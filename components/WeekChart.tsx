import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space, type } from '@/constants/theme';
import type { DayPoint } from '@/lib/nutrition';

const HEIGHT = 120;

export default function WeekChart({ days, goal }: { days: DayPoint[]; goal: number }) {
  const max = Math.max(goal, ...days.map((d) => d.total), 1) * 1.1;
  const goalBottom = (goal / max) * HEIGHT;
  return (
    <View accessibilityLabel={`Calories for the last ${days.length} days`}>
      <View style={[styles.plot, { height: HEIGHT }]}>
        <View style={[styles.goalLine, { bottom: goalBottom }]} />
        {days.map((d) => (
          <View key={d.day} style={styles.col}>
            <View
              accessibilityLabel={`${d.label}: ${d.total} kilocalories`}
              style={[styles.bar, { height: Math.max(d.total > 0 ? 4 : 0, (d.total / max) * HEIGHT) }, d.isToday ? styles.barToday : styles.barPast, d.total > goal && styles.barOver]}
            />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {days.map((d) => (
          <Text key={d.day} style={[styles.label, d.isToday && styles.labelToday]}>
            {d.label}
          </Text>
        ))}
      </View>
      <Text style={[type.small, styles.caption]}>Dashed line is your daily goal ({goal} kcal).</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  goalLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderTopColor: colors.faint, borderStyle: 'dashed' },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  bar: { width: '70%', maxWidth: 36, borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  barPast: { backgroundColor: '#B9D2C4' },
  barToday: { backgroundColor: colors.accent },
  barOver: { backgroundColor: colors.warn },
  labels: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  label: { flex: 1, textAlign: 'center', fontSize: 12, color: colors.muted },
  labelToday: { color: colors.text, fontWeight: '700' },
  caption: { marginTop: space.sm },
});
