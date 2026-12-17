/** A language tag such as "en", "en-IN" or "pt-BR". Anything else is ignored. */
export function sanitizeLang(input: unknown): string | undefined {
  if (typeof input !== 'string') return undefined;
  const tag = input.trim();
  return /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8}){0,2}$/.test(tag) ? tag : undefined;
}
