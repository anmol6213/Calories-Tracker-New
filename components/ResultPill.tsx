import React from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Reveal } from '@/components/Anim';
import { colors } from '@/constants/theme';

const fixed = { position: 'fixed', left: 0, right: 0, alignItems: 'center', zIndex: 100 } as unknown as ViewStyle;

/** Floating shortcut back to the result when it has scrolled out of view (web). */
export default function ResultPill({ title, kcal, bottom, onPress }: { title: string; kcal: number; bottom: number; onPress: () => void }) {
  return (
    <View style={[fixed, { bottom }]} pointerEvents="box-none">
      <Reveal>
        <Pressable accessibilityRole="button" accessibilityLabel="Jump back to your result" onPress={onPress} style={styles.pill}>
          <View style={styles.dot} />
          <Text style={styles.text} numberOfLines={1}>
            {title} · {kcal} kcal
          </Text>
          <Text style={styles.arrow}>↑</Text>
        </Pressable>
      </Reveal>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: 340, backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 12, shadowColor: '#000000', shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  text: { flexShrink: 1, fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  arrow: { fontSize: 16, fontWeight: '800', color: colors.accent },
});
