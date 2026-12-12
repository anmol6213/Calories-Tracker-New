import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  bg: '#F3F4F0',
  card: '#FFFFFF',
  surface: '#F7F8F5',
  border: '#E4E6DF',
  text: '#13150F',
  muted: '#62665B',
  faint: '#9A9E92',
  accent: '#1E5A3C',
  accentDark: '#164530',
  accentSoft: '#E4EFE8',
  accentText: '#FFFFFF',
  danger: '#A8261D',
  dangerBg: '#FBEDEB',
  warn: '#B26A00',
  protein: '#3F6FB5',
  carbs: '#D79B2B',
  fat: '#B8584F',
} as const;

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radius = { control: 10, card: 18, pill: 999 } as const;

export const shadow: ViewStyle = Platform.select({
  web: { boxShadow: '0 1px 2px rgba(19,21,15,0.04), 0 8px 24px rgba(19,21,15,0.05)' } as ViewStyle,
  default: { shadowColor: '#13150F', shadowOpacity: 0.06, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
})!;

export const type = {
  display: { fontSize: 40, lineHeight: 44, fontWeight: '700' as const, color: colors.text, letterSpacing: -1 },
  h1: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const, color: colors.text, letterSpacing: -0.4 },
  h2: { fontSize: 17, lineHeight: 24, fontWeight: '600' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, color: colors.muted, letterSpacing: 0.7, textTransform: 'uppercase' as const },
};

export const WIDE_BREAKPOINT = 960;
