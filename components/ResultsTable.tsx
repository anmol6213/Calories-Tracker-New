import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type } from '@/constants/theme';
import type { FoodItem } from '@/lib/schema';

type Props = { items: FoodItem[]; totalCalories: number; notes?: string };

export default function ResultsTable({ items, totalCalories, notes }: Props) {
  return (
    <View accessibilityLabel="Estimated calories">
      <View style={styles.table}>
        {items.map((item, i) => (
          <View key={`${item.name}-${i}`} style={[styles.row, i > 0 && styles.rowBorder]}>
            <View style={styles.name}>
              <Text style={type.body}>{item.name}</Text>
              {item.quantity ? <Text style={type.small}>{item.quantity}</Text> : null}
            </View>
            <Text style={styles.kcal}>{item.calories} kcal</Text>
          </View>
        ))}
        <View style={[styles.row, styles.total]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{totalCalories} kcal</Text>
        </View>
      </View>
      {notes ? <Text style={[type.small, styles.notes]}>{notes}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  table: { borderWidth: 1, borderColor: colors.border, borderRadius: radius, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: space.md },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { flex: 1, paddingRight: space.md },
  kcal: { ...type.body, fontVariant: ['tabular-nums'] },
  total: { backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
  totalLabel: { ...type.body, fontWeight: '700' },
  totalValue: { ...type.body, fontWeight: '700', fontVariant: ['tabular-nums'] },
  notes: { marginTop: space.sm },
});
