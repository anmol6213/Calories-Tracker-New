import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MEAL_COLOR, colors, space, type } from '@/constants/theme';
import { MEAL_KEYS, MEAL_LABEL, type DayPoint } from '@/lib/nutrition';

const HEIGHT = 132;
const ORDER = MEAL_KEYS; // bottom to top

export default function WeekChart({ days, goal }: { days: DayPoint[]; goal: number }) {
  const max = Math.max(goal, ...days.map((d) => d.total), 1) * 1.08;
  const goalBottom = (goal / max) * HEIGHT;
  const used = ORDER.filter((k) => days.some((d) => d.meals[k] > 0));

  return (
    <View accessibilityLabel={`Calories for the last ${days.length} days`}>
      <View style={[styles.plot, { height: HEIGHT }]}>
        {days.map((d) => (
          <View key={d.day} style={styles.col}>
            <View style={styles.track} />
            <View accessibilityLabel={`${d.label}: ${d.total} kilocalories`} style={[styles.stack, { height: (d.total / max) * HEIGHT }, d.isToday && styles.today]}>
              {ORDER.map((k) => (d.meals[k] > 0 ? <View key={k} style={{ flex: d.meals[k], backgroundColor: MEAL_COLOR[k], opacity: d.isToday ? 1 : 0.8 }} /> : null))}
            </View>
          </View>
        ))}
        <View pointerEvents="none" style={[styles.goalLine, { bottom: goalBottom }]} />
      </View>
      <View style={styles.labels}>
        {days.map((d) => (
          <Text key={d.day} style={[styles.label, d.isToday && styles.labelToday]}>
            {d.label}
          </Text>
        ))}
      </View>
      <View style={styles.legend}>
        {used.map((k) => (
          <View key={k} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: MEAL_COLOR[k] }]} />
            <Text style={type.small}>{k === 'other' ? 'Other' : MEAL_LABEL[k]}</Text>
          </View>
        ))}
        <Text style={type.small}>Dashed line: goal {goal}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  goalLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1.5, borderTopColor: colors.ink, borderStyle: 'dashed', opacity: 0.5 },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  track: { position: 'absolute', bottom: 0, top: 0, width: '62%', maxWidth: 40, backgroundColor: colors.surface, borderRadius: 12 },
  stack: { width: '62%', maxWidth: 40, borderRadius: 12, overflow: 'hidden', justifyContent: 'flex-end', flexDirection: 'column-reverse', minHeight: 0 },
  today: {},
  labels: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  label: { flex: 1, textAlign: 'center', fontSize: 12, color: colors.muted },
  labelToday: { color: colors.text, fontWeight: '800' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: space.md, alignItems: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 9, height: 9, borderRadius: 5 },
});
