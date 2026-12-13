import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space, type } from '@/constants/theme';
import type { Macros } from '@/lib/nutrition';

const ROWS = [
  { key: 'protein', label: 'Protein', color: colors.protein },
  { key: 'carbs', label: 'Carbs', color: colors.carbs },
  { key: 'fat', label: 'Fat', color: colors.fat },
] as const;

export default function MacroBar({ macros, onDark }: { macros: Macros; onDark?: boolean }) {
  const total = macros.protein + macros.carbs + macros.fat;
  if (total <= 0) return null;
  return (
    <View accessibilityLabel={`Protein ${macros.protein} grams, carbs ${macros.carbs} grams, fat ${macros.fat} grams`}>
      <View style={styles.bar}>
        {ROWS.map((r) => (macros[r.key] > 0 ? <View key={r.key} style={{ flex: macros[r.key], backgroundColor: r.color }} /> : null))}
      </View>
      <View style={styles.legend}>
        {ROWS.map((r) => (
          <View key={r.key} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: r.color }]} />
            <Text style={[type.small, onDark && { color: '#CDBBA6' }]}>
              {r.label} <Text style={[styles.g, onDark && { color: colors.cream }]}>{macros[r.key]} g</Text>
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 8, borderRadius: 4, overflow: 'hidden', flexDirection: 'row', backgroundColor: colors.border, gap: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  g: { color: colors.text, fontWeight: '600' },
});
