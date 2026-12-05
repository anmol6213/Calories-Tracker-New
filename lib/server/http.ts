/** Minimal request/response shapes so the handler is testable without @vercel/node. */
export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}
export interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): unknown;
  json(body: unknown): unknown;
  end(): unknown;
}

const first = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

export function clientIp(req: ApiRequest): string {
  const fwd = first(req.headers['x-forwarded-for']);
  if (fwd) return fwd.split(',')[0].trim();
  return first(req.headers['x-real-ip']) ?? req.socket?.remoteAddress ?? 'unknown';
}

export function header(req: ApiRequest, name: string): string | undefined {
  return first(req.headers[name.toLowerCase()]);
}
