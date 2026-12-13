import { MAX_HINT, sanitizeHint } from '../lib/server/hint';
import { buildMessages } from '../lib/server/prompt';

describe('sanitizeHint', () => {
  it('accepts a missing or empty hint', () => {
    expect(sanitizeHint(undefined)).toEqual({ ok: true });
    expect(sanitizeHint('')).toEqual({ ok: true });
    expect(sanitizeHint('   ')).toEqual({ ok: true });
  });

  it('rejects non-string hints', () => {
    expect(sanitizeHint(42).ok).toBe(false);
    expect(sanitizeHint({ a: 1 }).ok).toBe(false);
  });

  it('collapses whitespace and strips quotes, backticks and backslashes', () => {
    expect(sanitizeHint('  sponge   gourd "bhaji" `x` \\ ')).toEqual({ ok: true, hint: 'sponge gourd bhaji x' });
  });

  it('removes control characters and newlines', () => {
    expect(sanitizeHint('line1\nline2\u0000end')).toEqual({ ok: true, hint: 'line1 line2 end' });
  });

  it('caps the length', () => {
    const r = sanitizeHint('a'.repeat(500));
    expect(r.ok && r.hint?.length).toBe(MAX_HINT);
  });
});

describe('buildMessages', () => {
  const text = (msgs: ReturnType<typeof buildMessages>) => (msgs[1].content as { type: string; text?: string }[])[0].text!;

  it('adds the hint to the user message only when given', () => {
    expect(text(buildMessages('image/jpeg', 'AAAA'))).not.toMatch(/says/);
    expect(text(buildMessages('image/jpeg', 'AAAA', 'turai bhaji'))).toContain('turai bhaji');
  });

  it('tells the model to treat hints as data', () => {
    expect(String(buildMessages('image/jpeg', 'AAAA')[0].content)).toMatch(/untrusted data/);
  });
});
