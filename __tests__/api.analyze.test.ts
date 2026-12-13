import handler from '../api/analyze';
import type { ApiRequest, ApiResponse } from '../lib/server/http';

const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)]).toString('base64');

function makeRes() {
  const res = { statusCode: 200, headers: {} as Record<string, string>, body: undefined as unknown } as any;
  res.status = (c: number) => ((res.statusCode = c), res);
  res.setHeader = (k: string, v: string) => ((res.headers[k] = v), res);
  res.json = (b: unknown) => ((res.body = b), res);
  res.end = () => res;
  return res as ApiResponse & { statusCode: number; headers: Record<string, string>; body: any };
}

const req = (over: Partial<ApiRequest> = {}, ip = '1.1.1.1'): ApiRequest => ({
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
  body: { image: jpeg },
  ...over,
});

const modelReply = (content: string) => ({ ok: true, status: 200, json: async () => ({ choices: [{ message: { content } }] }) });
let ipCounter = 0;
const freshIp = () => `10.0.0.${++ipCounter}`;

beforeEach(() => {
  process.env.OPENROUTER_API_KEY = 'test-key';
  delete process.env.ALLOWED_ORIGINS;
  (global as any).fetch = jest.fn();
  jest.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe('POST /api/analyze', () => {
  it('rejects non-POST methods', async () => {
    const res = makeRes();
    await handler(req({ method: 'GET' }, freshIp()), res);
    expect(res.statusCode).toBe(405);
    expect(res.headers.Allow).toContain('POST');
  });

  it('returns 500 without leaking details when the key is missing', async () => {
    delete process.env.OPENROUTER_API_KEY;
    const res = makeRes();
    await handler(req({}, freshIp()), res);
    expect(res.statusCode).toBe(500);
    expect(JSON.stringify(res.body)).not.toMatch(/key/i);
  });

  it('rejects wrong content type', async () => {
    const res = makeRes();
    await handler(req({ headers: { 'content-type': 'text/plain', 'x-forwarded-for': freshIp() } }), res);
    expect(res.statusCode).toBe(415);
  });

  it('rejects an invalid image without calling the model', async () => {
    const res = makeRes();
    await handler(req({ body: { image: 'AAAA' } }, freshIp()), res);
    expect(res.statusCode).toBe(400);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('returns a normalized result and recomputes the total', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(
      modelReply('```json\n{"isFood":true,"totalCalories":1,"items":[{"name":"Roti","quantity":"2","calories":240},{"name":"Sabzi","calories":120}]}\n```'),
    );
    const res = makeRes();
    await handler(req({}, freshIp()), res);
    expect(res.statusCode).toBe(200);
    expect(res.body.totalCalories).toBe(360);
    expect(res.headers['Cache-Control']).toBe('no-store');
    const [, init] = (global.fetch as jest.Mock).mock.calls[0];
    expect(init.headers.Authorization).toBe('Bearer test-key');
  });

  it('hides upstream errors from the client', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 401, json: async () => ({ error: 'secret upstream detail' }) });
    const res = makeRes();
    await handler(req({}, freshIp()), res);
    expect(res.statusCode).toBe(502);
    expect(JSON.stringify(res.body)).not.toContain('secret');
  });

  it('maps upstream 429 to 503', async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: false, status: 429, json: async () => ({}) });
    const res = makeRes();
    await handler(req({}, freshIp()), res);
    expect(res.statusCode).toBe(503);
  });

  it('returns 502 when the model reply is not JSON', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(modelReply('I cannot help with that.'));
    const res = makeRes();
    await handler(req({}, freshIp()), res);
    expect(res.statusCode).toBe(502);
  });

  it('passes a cleaned hint to the model and rejects a non-text hint', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(modelReply('{"isFood":true,"items":[{"name":"Bhaji","calories":120}]}'));
    const ok = makeRes();
    await handler(req({ body: { image: jpeg, hint: '  sponge gourd "bhaji"  ' } }, freshIp()), ok);
    expect(ok.statusCode).toBe(200);
    const sent = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
    expect(JSON.stringify(sent.messages)).toContain('sponge gourd bhaji');

    const bad = makeRes();
    await handler(req({ body: { image: jpeg, hint: { x: 1 } } }, freshIp()), bad);
    expect(bad.statusCode).toBe(400);
  });

  it('trims whitespace and a Bearer prefix from the key', async () => {
    process.env.OPENROUTER_API_KEY = '  Bearer sk-or-v1-abc \n';
    (global.fetch as jest.Mock).mockResolvedValue(modelReply('{"isFood":false,"items":[]}'));
    await handler(req({}, freshIp()), makeRes());
    expect((global.fetch as jest.Mock).mock.calls[0][1].headers.Authorization).toBe('Bearer sk-or-v1-abc');
  });

  it('rate limits per IP', async () => {
    (global.fetch as jest.Mock).mockResolvedValue(modelReply('{"isFood":true,"items":[{"name":"Egg","calories":70}]}'));
    const ip = freshIp();
    let last = makeRes();
    for (let i = 0; i < 11; i++) {
      last = makeRes();
      await handler(req({}, ip), last);
    }
    expect(last.statusCode).toBe(429);
    expect(Number(last.headers['Retry-After'])).toBeGreaterThan(0);
  });

  it('only sends CORS headers to allow-listed origins', async () => {
    process.env.ALLOWED_ORIGINS = 'https://good.example';
    (global.fetch as jest.Mock).mockResolvedValue(modelReply('{"isFood":false,"items":[]}'));
    const ok = makeRes();
    await handler(req({ headers: { 'content-type': 'application/json', origin: 'https://good.example', 'x-forwarded-for': freshIp() } }), ok);
    expect(ok.headers['Access-Control-Allow-Origin']).toBe('https://good.example');
    const bad = makeRes();
    await handler(req({ headers: { 'content-type': 'application/json', origin: 'https://evil.example', 'x-forwarded-for': freshIp() } }), bad);
    expect(bad.headers['Access-Control-Allow-Origin']).toBeUndefined();
  });
});
