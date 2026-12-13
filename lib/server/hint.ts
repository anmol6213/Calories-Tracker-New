export const MAX_HINT = 120;

export type HintCheck = { ok: true; hint?: string } | { ok: false; reason: string };

/** The hint is free text from the user. Clean it, cap it, and never treat it as an instruction. */
export function sanitizeHint(input: unknown): HintCheck {
  if (input === undefined || input === null || input === '') return { ok: true };
  if (typeof input !== 'string') return { ok: false, reason: 'Hint must be text.' };
  const cleaned = input
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f"`\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_HINT);
  return cleaned ? { ok: true, hint: cleaned } : { ok: true };
}
