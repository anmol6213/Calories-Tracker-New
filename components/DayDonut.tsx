import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { MEAL_COLOR, colors, fonts } from '@/constants/theme';
import { useMounted } from '@/hooks/useMounted';
import { MEAL_KEYS, type MealBreakdown } from '@/lib/nutrition';

type Props = { meals: MealBreakdown; total: number; goal: number; size?: number; onDark?: boolean };

const GAP = 4;

/** Donut split by meal type. A full circle equals the goal (or the total, if you went over). */
export default function DayDonut({ meals, total, goal, size = 160, onDark }: Props) {
  const mounted = useMounted();
  const stroke = 16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const scale = Math.max(goal, total, 1);

  let start = 0;
  const arcs = MEAL_KEYS.filter((k) => meals[k] > 0).map((k) => {
    const len = (meals[k] / scale) * c;
    const arc = { key: k, len: Math.max(0, len - GAP), start };
    start += len;
    return arc;
  });

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${total} of ${goal} kilocalories today`}
      accessibilityValue={{ min: 0, max: goal, now: Math.min(total, goal) }}>
      {mounted ? (
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={onDark ? 'rgba(255,248,234,0.12)' : colors.surface} strokeWidth={stroke} fill="none" />
          {arcs.map((a) => (
            <Circle
              key={a.key}
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={MEAL_COLOR[a.key]}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${a.len} ${c - a.len}`}
              strokeDashoffset={-a.start}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          ))}
        </Svg>
      ) : null}
      <View style={styles.center} pointerEvents="none">
        <Text style={[styles.value, { color: onDark ? colors.cream : colors.text, fontSize: size * 0.24 }]}>{total}</Text>
        <Text style={[styles.unit, { color: onDark ? '#CDBBA6' : colors.muted }]}>of {goal} kcal</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  value: { fontFamily: fonts.display, fontWeight: '400', letterSpacing: -1 },
  unit: { fontSize: 12, marginTop: 2 },
});
