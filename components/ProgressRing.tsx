import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '@/constants/theme';
import { useMounted } from '@/hooks/useMounted';

type Props = { value: number; goal: number; size?: number };

export default function ProgressRing({ value, goal, size = 148 }: Props) {
  // react-native-svg output differs between static render and client, so draw it after mount.
  const mounted = useMounted();
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = goal > 0 ? Math.min(1, value / goal) : 0;
  const over = value > goal;
  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${value} of ${goal} kilocalories today`}
      accessibilityValue={{ min: 0, max: goal, now: Math.min(value, goal) }}>
      {mounted ? (
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.accentSoft} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={over ? colors.warn : colors.accent}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c}`}
          strokeDashoffset={c * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      ) : null}
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.unit}>of {goal} kcal</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 30, lineHeight: 34, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  unit: { fontSize: 12, color: colors.muted, marginTop: 2 },
});
