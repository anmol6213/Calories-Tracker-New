import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  bg: '#F7F4EE',
  card: '#FFFFFF',
  surface: '#EFEAE0',
  border: '#E3DCCD',
  text: '#1B1712',
  muted: '#6F675B',
  faint: '#A8978A',
  ink: '#1B1712',
  inkSoft: '#2B251D',
  cream: '#FFF8EA',
  accent: '#E5432D',
  accentDark: '#C5311C',
  accentSoft: '#FCE6E1',
  accentText: '#FFFFFF',
  turmeric: '#F2B01E',
  cilantro: '#2E8B57',
  beet: '#8A3366',
  sand: '#B9AA98',
  danger: '#A8261D',
  dangerBg: '#FBEDEB',
  warn: '#B26A00',
  protein: '#2F7F86',
  carbs: '#D9A441',
  fat: '#C86B4A',
} as const;

export const MEAL_COLOR = {
  breakfast: colors.turmeric,
  lunch: colors.cilantro,
  dinner: colors.accent,
  snack: colors.beet,
  other: colors.sand,
} as const;

export const BUBBLE_COLORS = [colors.accent, colors.cilantro, colors.turmeric, colors.beet, '#2F7F86', '#9A5B2E', '#6B7A3A'] as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radius = { control: 14, card: 20, pill: 999 } as const;

export const fonts = {
  display: Platform.select({ web: "Inter, 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif", default: 'System' })!,
  italic: Platform.select({ web: "Inter, 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif", default: 'System' })!,
};

export const shadow: ViewStyle = Platform.select({
  web: { boxShadow: '0 1px 0 rgba(27,23,18,0.04), 0 4px 14px rgba(27,23,18,0.05)' } as ViewStyle,
  default: { shadowColor: '#2A1A14', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
})!;

const serif = (size: number, lineHeight: number, color: string = colors.text): TextStyle => ({
  fontFamily: fonts.display,
  fontWeight: '800',
  fontSize: size,
  lineHeight,
  color,
  letterSpacing: -1,
});

export const type = {
  display: serif(38, 42),
  hero: serif(72, 72),
  h1: serif(32, 38),
  num: serif(34, 38),
  h2: { fontSize: 17, lineHeight: 24, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontSize: 11, lineHeight: 16, fontWeight: '700' as const, color: colors.muted, letterSpacing: 1.2, textTransform: 'uppercase' as const },
  italic: { fontFamily: fonts.italic, fontWeight: '400' as const },
};

export { serif };

export const WIDE_BREAKPOINT = 900;
