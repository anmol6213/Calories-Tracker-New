/**
 * Fixed-window, in-memory limiter.
 * Honest limitation: on serverless each warm instance has its own memory, so this only slows
 * casual abuse. The hard cost guard is a spending limit on the OpenRouter key itself.
 */
export type RateLimiter = { check: (key: string) => { ok: boolean; retryAfterSec: number } };

export function createRateLimiter(opts: { limit: number; windowMs: number; now?: () => number }): RateLimiter {
  const now = opts.now ?? Date.now;
  const hits = new Map<string, { count: number; resetAt: number }>();

  return {
    check(key) {
      const t = now();
      if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= t) hits.delete(k);

      const cur = hits.get(key);
      if (!cur || cur.resetAt <= t) {
        hits.set(key, { count: 1, resetAt: t + opts.windowMs });
        return { ok: true, retryAfterSec: 0 };
      }
      if (cur.count >= opts.limit) return { ok: false, retryAfterSec: Math.max(1, Math.ceil((cur.resetAt - t) / 1000)) };
      cur.count += 1;
      return { ok: true, retryAfterSec: 0 };
    },
  };
}
