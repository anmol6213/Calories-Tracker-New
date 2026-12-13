import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MEAL_COLOR, colors } from '@/constants/theme';
import { MEAL_KEYS, MEAL_LABEL, type MealBreakdown } from '@/lib/nutrition';

export default function MealLegend({ meals, onDark }: { meals: MealBreakdown; onDark?: boolean }) {
  const keys = MEAL_KEYS.filter((k) => meals[k] > 0);
  if (keys.length === 0) return null;
  return (
    <View style={styles.row}>
      {keys.map((k) => (
        <View key={k} style={styles.item}>
          <View style={[styles.dot, { backgroundColor: MEAL_COLOR[k] }]} />
          <Text style={[styles.text, { color: onDark ? '#CDBBA6' : colors.muted }]}>
            {k === 'other' ? 'Other' : MEAL_LABEL[k]} <Text style={{ color: onDark ? colors.cream : colors.text, fontWeight: '700' }}>{meals[k]}</Text>
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  text: { fontSize: 12 },
});
