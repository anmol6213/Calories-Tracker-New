export const colors = {
  bg: '#FFFFFF',
  surface: '#F6F6F3',
  border: '#E2E2DD',
  text: '#141414',
  muted: '#62625C',
  accent: '#1E5A3C',
  accentText: '#FFFFFF',
  danger: '#A8261D',
  dangerBg: '#FBEDEB',
} as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = 6;

export const type = {
  h1: { fontSize: 26, lineHeight: 32, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 17, lineHeight: 24, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, color: colors.muted, letterSpacing: 0.6 },
};
