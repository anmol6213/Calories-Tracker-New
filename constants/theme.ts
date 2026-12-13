import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  bg: '#F5EFE2',
  card: '#FFFCF4',
  surface: '#EBE3D2',
  border: '#DDD2BC',
  text: '#16130E',
  muted: '#62594B',
  faint: '#9A8F7C',
  ink: '#0F3D2E',
  inkSoft: '#17513E',
  cream: '#FFF8EA',
  accent: '#DA4120',
  mirchi: '#E5432D',
  accentDark: '#B8330F',
  accentSoft: '#FBE1D8',
  accentText: '#FFFFFF',
  turmeric: '#FFD25A',
  cilantro: '#2E8B57',
  beet: '#8A3366',
  sand: '#B9AA98',
  danger: '#B42318',
  dangerBg: '#FDECEA',
  warn: '#B26A00',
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
  web: { boxShadow: '0 1px 0 rgba(22,19,14,0.05), 0 6px 18px rgba(22,19,14,0.06)' } as ViewStyle,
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
