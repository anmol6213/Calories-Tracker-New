import { Platform } from 'react-native';
import { analysisResultSchema, type AnalysisResult } from '@/lib/schema';

const TIMEOUT_MS = 35_000;

function endpoint(baseUrl: string | undefined): string {
  // Web is served from the same origin as the API. Native builds need the deployed URL.
  if (Platform.OS === 'web') return '/api/analyze';
  const base = baseUrl;
  if (!base) throw new Error('EXPO_PUBLIC_API_URL is not set.');
  return `${base.replace(/\/+$/, '')}/api/analyze`;
}

export async function analyzeImage(
  base64: string,
  fetchImpl: typeof fetch = fetch,
  baseUrl: string | undefined = process.env.EXPO_PUBLIC_API_URL,
  hint?: string,
  lang?: string,
): Promise<AnalysisResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetchImpl(endpoint(baseUrl), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64, ...(hint ? { hint } : {}), ...(lang ? { lang } : {}) }),
      signal: controller.signal,
    });

    const body: unknown = await res.json().catch(() => null);

    if (!res.ok) {
      const message = body && typeof body === 'object' && 'error' in body ? String((body as { error: unknown }).error) : '';
      throw new Error(message || `Request failed (${res.status}).`);
    }
    return analysisResultSchema.parse(body);
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') throw new Error('The request timed out. Please try again.');
    if (e instanceof Error && e.name === 'ZodError') throw new Error('Unexpected response from the server.');
    throw e instanceof Error ? e : new Error('Something went wrong.');
  } finally {
    clearTimeout(timer);
  }
}
