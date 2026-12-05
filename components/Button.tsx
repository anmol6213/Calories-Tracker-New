import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius } from '@/constants/theme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  flex?: boolean;
};

export default function Button({ label, onPress, variant = 'primary', disabled, loading, flex }: Props) {
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles[variant], flex && styles.flex, off && styles.off, pressed && styles.pressed]}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.accentText : colors.text} />
      ) : (
        <Text style={[styles.text, variant === 'primary' && styles.textPrimary, variant === 'danger' && styles.textDanger]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 44, paddingHorizontal: 16, borderRadius: radius, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  flex: { flex: 1 },
  primary: { backgroundColor: colors.accent, borderColor: colors.accent },
  secondary: { backgroundColor: colors.bg, borderColor: colors.border },
  danger: { backgroundColor: colors.bg, borderColor: colors.danger },
  off: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  text: { fontSize: 15, fontWeight: '600', color: colors.text },
  textPrimary: { color: colors.accentText },
  textDanger: { color: colors.danger },
});
