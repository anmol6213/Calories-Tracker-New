import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  bg: '#FAF3E6',
  card: '#FFFDF8',
  surface: '#F4EAD8',
  border: '#E8DCC4',
  text: '#2A1A14',
  muted: '#7A6657',
  faint: '#A8978A',
  ink: '#2A1A14',
  inkSoft: '#3B2A22',
  cream: '#FFF8EA',
  accent: '#C8442B',
  accentDark: '#A8341F',
  accentSoft: '#F8E3DC',
  accentText: '#FFFFFF',
  turmeric: '#E8A317',
  cilantro: '#4E8B57',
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
export const radius = { control: 12, card: 22, pill: 999 } as const;

export const fonts = {
  display: Platform.select({ web: "Fraunces_600SemiBold, Georgia, 'Times New Roman', serif", default: 'Fraunces_600SemiBold' })!,
  italic: Platform.select({ web: "Fraunces_400Regular_Italic, Georgia, 'Times New Roman', serif", default: 'Fraunces_400Regular_Italic' })!,
};

export const shadow: ViewStyle = Platform.select({
  web: { boxShadow: '0 1px 2px rgba(42,26,20,0.05), 0 10px 28px rgba(42,26,20,0.07)' } as ViewStyle,
  default: { shadowColor: '#2A1A14', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
})!;

const serif = (size: number, lineHeight: number, color: string = colors.text): TextStyle => ({
  fontFamily: fonts.display,
  fontWeight: '400',
  fontSize: size,
  lineHeight,
  color,
  letterSpacing: -0.5,
});

export const type = {
  display: serif(46, 50),
  h1: serif(32, 38),
  num: serif(34, 38),
  h2: { fontSize: 17, lineHeight: 24, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontSize: 11, lineHeight: 16, fontWeight: '700' as const, color: colors.muted, letterSpacing: 1.2, textTransform: 'uppercase' as const },
  italic: { fontFamily: fonts.italic, fontWeight: '400' as const },
};

export { serif };

export const WIDE_BREAKPOINT = 960;
