import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, space, type } from '@/constants/theme';
import type { FoodItem } from '@/lib/schema';

type Props = { items: FoodItem[]; totalCalories: number; notes?: string };

const macroLine = (i: FoodItem) => {
  const parts = [
    i.proteinG !== undefined ? `P ${Math.round(i.proteinG)}g` : null,
    i.carbsG !== undefined ? `C ${Math.round(i.carbsG)}g` : null,
    i.fatG !== undefined ? `F ${Math.round(i.fatG)}g` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
};

export default function ResultsTable({ items, totalCalories, notes }: Props) {
  return (
    <View accessibilityLabel="Estimated calories">
      {items.map((item, i) => {
        const macros = macroLine(item);
        return (
          <View key={`${item.name}-${i}`} style={[styles.row, i > 0 && styles.rowBorder]}>
            <View style={styles.name}>
              <Text style={styles.itemName}>{item.name}</Text>
              {item.quantity ? <Text style={type.small}>{item.quantity}</Text> : null}
              {macros ? <Text style={styles.macros}>{macros}</Text> : null}
            </View>
            <Text style={styles.kcal}>{item.calories} kcal</Text>
          </View>
        );
      })}
      <View style={[styles.row, styles.total]}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>{totalCalories} kcal</Text>
      </View>
      {notes ? <Text style={[type.small, styles.notes]}>{notes}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  name: { flex: 1, paddingRight: space.md },
  itemName: { ...type.body, fontWeight: '600' },
  macros: { fontSize: 12, color: colors.faint, marginTop: 2 },
  kcal: { ...type.body, fontVariant: ['tabular-nums'] },
  total: { borderTopWidth: 1.5, borderTopColor: colors.ink, marginTop: space.xs },
  totalLabel: { ...type.h2 },
  totalValue: { fontFamily: fonts.display, fontWeight: '400', fontSize: 20, color: colors.text, fontVariant: ['tabular-nums'] },
  notes: { marginTop: space.sm },
});
