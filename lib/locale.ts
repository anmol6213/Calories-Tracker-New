/** Device language as a tag such as "en-IN", so results come back in the person's own language. */
export function deviceLanguage(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    return undefined;
  }
}
