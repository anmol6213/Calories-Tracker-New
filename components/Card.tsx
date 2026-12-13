import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, radius, shadow, space } from '@/constants/theme';

export default function Card({ children, style, flat, dark }: { children: React.ReactNode; style?: ViewStyle; flat?: boolean; dark?: boolean }) {
  return <View style={[styles.card, !flat && shadow, dark && styles.dark, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius.card, borderWidth: 1, borderColor: colors.border, padding: space.md + 6 },
  dark: { backgroundColor: colors.ink, borderColor: colors.ink },
});
