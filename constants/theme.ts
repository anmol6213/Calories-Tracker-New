import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  bg: '#0E110D',
  card: '#151A13',
  surface: '#1D231B',
  border: '#2A3227',
  text: '#F3F6EE',
  muted: '#9BA695',
  faint: '#657060',
  ink: '#1F281B',
  inkSoft: '#283324',
  cream: '#FFF8EA',
  accent: '#C6F54A',
  mirchi: '#E5432D',
  accentDark: '#A9DB2E',
  accentSoft: 'rgba(198,245,74,0.14)',
  accentText: '#0E110D',
  turmeric: '#F2B01E',
  cilantro: '#2E8B57',
  beet: '#8A3366',
  sand: '#B9AA98',
  danger: '#FF8F80',
  dangerBg: '#2E1714',
  warn: '#F2B01E',
  protein: '#2F7F86',
  carbs: '#D9A441',
  fat: '#C86B4A',
} as const;

export const MEAL_COLOR = {
  breakfast: colors.turmeric,
  lunch: colors.cilantro,
  dinner: colors.mirchi,
  snack: colors.beet,
  other: colors.sand,
} as const;

export const BUBBLE_COLORS = [colors.accent, colors.cilantro, colors.turmeric, colors.beet, '#2F7F86', '#9A5B2E', '#6B7A3A'] as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radius = { control: 14, card: 20, pill: 999 } as const;

export const fonts = {
  body: Platform.select({ web: "DMSans, System, 'Segoe UI', system-ui, sans-serif", default: 'System' })!,
  display: Platform.select({ web: "Bricolage, 'Segoe UI', system-ui, sans-serif", default: 'System' })!,
  italic: Platform.select({ web: "Bricolage, 'Segoe UI', system-ui, sans-serif", default: 'System' })!,
};

export const shadow: ViewStyle = Platform.select({
  web: { boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 18px 40px rgba(0,0,0,0.35)' } as ViewStyle,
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
  hero: serif(76, 82),
  h1: serif(32, 38),
  num: serif(34, 38),
  h2: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, fontWeight: '600' as const, color: colors.text },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontFamily: fonts.body, fontSize: 11, lineHeight: 16, fontWeight: '700' as const, color: colors.muted, letterSpacing: 1.2, textTransform: 'uppercase' as const },
  italic: { fontFamily: fonts.italic, fontWeight: '400' as const },
};

export { serif };

export const WIDE_BREAKPOINT = 900;
