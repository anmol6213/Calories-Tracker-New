import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { colors } from '@/constants/theme';

const glow = Platform.select<ViewStyle>({
  web: { boxShadow: '0 10px 40px rgba(198,245,74,0.35)' } as unknown as ViewStyle,
  default: { shadowColor: colors.accent, shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
})!;

/** Hero call-to-action: lime gradient with a soft glow. */
export default function GlowButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={(s) => [
        styles.wrap,
        glow,
        disabled && { opacity: 0.5 },
        (s as unknown as { hovered?: boolean }).hovered && { transform: [{ translateY: -2 }] },
        s.pressed && { transform: [{ scale: 0.98 }] },
      ]}>
      <LinearGradient colors={['#DFFF7A', '#B4E93A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
        <Text style={styles.text}>{label}</Text>
        <Text style={styles.text}>→</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 16 },
  fill: { minHeight: 56, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 22 },
  text: { fontSize: 17, fontWeight: '800', color: colors.accentText },
});
