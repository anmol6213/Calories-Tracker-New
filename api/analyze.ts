import { analysisResultSchema } from '../lib/schema';
import { sanitizeHint } from '../lib/server/hint';
import { sanitizeLang } from '../lib/server/lang';
import { validateImage } from '../lib/server/image';
import { extractJson, normalizeResult } from '../lib/server/parse';
import { buildMessages } from '../lib/server/prompt';
import { createRateLimiter } from '../lib/server/rateLimit';
import { clientIp, header, type ApiRequest, type ApiResponse } from '../lib/server/http';

const UPSTREAM_URL = 'https://openrouter.ai/api/v1/chat/completions';
const UPSTREAM_TIMEOUT_MS = 25_000;
const DEFAULT_MODEL = 'google/gemini-3.7-flash';

const limiter = createRateLimiter({ limit: 10, windowMs: 60_000 });

function fail(res: ApiResponse, status: number, code: string, error: string) {
  return res.status(status).json({ error, code });
}

function applyCors(req: ApiRequest, res: ApiResponse) {
  const origin = header(req, 'origin');
  const allowed = (process.env.ALLOWED_ORIGINS ?? '').split(',').map((s: string) => s.trim()).filter(Boolean);
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
    res.setHeader('Vary', 'Origin');
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  applyCors(req, res);

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return fail(res, 405, 'method_not_allowed', 'Use POST.');
  }

  const apiKey = process.env.OPENROUTER_API_KEY?.trim().replace(/^Bearer\s+/i, '');
  if (!apiKey) {
    console.error('OPENROUTER_API_KEY is not set');
    return fail(res, 500, 'not_configured', 'Service is not configured.');
  }

  const limit = limiter.check(clientIp(req));
  if (!limit.ok) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return fail(res, 429, 'rate_limited', 'Too many requests. Please wait a moment.');
  }

  if (!(header(req, 'content-type') ?? '').toLowerCase().startsWith('application/json')) {
    return fail(res, 415, 'bad_content_type', 'Content-Type must be application/json.');
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as { image?: unknown; hint?: unknown; lang?: unknown };
  const image = validateImage(body.image);
  if (!image.ok) return fail(res, 400, 'bad_image', image.reason);
  const hint = sanitizeHint(body.hint);
  if (!hint.ok) return fail(res, 400, 'bad_hint', hint.reason);
  const lang = sanitizeLang(body.lang);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(UPSTREAM_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-Title': 'Calories Tracker',
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
        temperature: 0.2,
        // Reasoning models spend part of this budget on thinking, so keep it generous.
        max_tokens: 4000,
        reasoning: { effort: 'low' },
        messages: buildMessages(image.mime, image.data, hint.hint, lang),
      }),
    });

    if (!upstream.ok) {
      // Log status only. Never forward upstream bodies or headers to the client.
      console.error('Upstream error status', upstream.status);
      return upstream.status === 429
        ? fail(res, 503, 'busy', 'The analysis service is busy. Try again shortly.')
        : fail(res, 502, 'upstream_error', 'Analysis failed. Please try again.');
    }

    const data = (await upstream.json()) as { choices?: { message?: { content?: unknown } }[] };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return fail(res, 502, 'bad_upstream_response', 'Analysis failed. Please try again.');

    const result = analysisResultSchema.parse(normalizeResult(extractJson(content)));
    return res.status(200).json(result);
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError';
    console.error('Analyze failed', aborted ? 'timeout' : err instanceof Error ? err.name : 'unknown');
    return aborted
      ? fail(res, 504, 'timeout', 'Analysis took too long. Please try again.')
      : fail(res, 502, 'analysis_failed', 'Could not read the analysis result. Please try again.');
  } finally {
    clearTimeout(timer);
  }
}
