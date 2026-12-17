import React from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { CountText } from '@/components/Anim';
import { colors, fonts, radius, type } from '@/constants/theme';

type CounterProps = { value: number; fontSize: number; fontWeight: number; textColor: string; style?: React.CSSProperties };
type GaugeProps = { value: number; liquidColor: string; glassColor: string; width: number; height: number; radius: number; ticks: number; unit: string; ariaLabel: string };

// React Bits widgets are DOM-only, so they are loaded on web only.
const Counter = Platform.OS === 'web' ? (require('@/components/fx/Counter').default as React.ComponentType<CounterProps>) : null;
const Gauge = Platform.OS === 'web' ? (require('@/components/fx/SloshGauge').default as React.ComponentType<GaugeProps>) : null;

/** The headline of a result: calories counting up, and a liquid gauge for the share of the daily goal. */
export default function ResultHero({ kcal, goal }: { kcal: number; goal: number }) {
  const { width } = useWindowDimensions();
  const small = width < 420;
  const pct = Math.min(100, Math.round((kcal / Math.max(1, goal)) * 100));
  return (
    <View style={styles.row} accessible accessibilityLabel={`${kcal} kilocalories, ${pct} percent of your daily goal`}>
      <View style={styles.left}>
        <View style={styles.numRow}>
          {Counter ? (
            <Counter value={kcal} fontSize={small ? 60 : 76} fontWeight={800} textColor={colors.text} style={{ fontFamily: fonts.display }} />
          ) : (
            <CountText value={kcal} style={[styles.big, small && styles.bigSm]} />
          )}
          <Text style={styles.unit}>kcal</Text>
        </View>
        <Text style={type.small}>
          {pct}% of your {goal} kcal goal
        </Text>
      </View>
      {Gauge ? (
        <Gauge value={pct} liquidColor={colors.accent} glassColor="#2A2A2A" width={84} height={small ? 130 : 150} radius={22} ticks={4} unit="%" ariaLabel="Share of your daily calorie goal" />
      ) : (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct}%` }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, backgroundColor: colors.surface, borderRadius: radius.card, padding: 20, marginTop: 12, marginBottom: 8 },
  left: { flex: 1, gap: 4 },
  numRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  big: { fontFamily: fonts.display, fontWeight: '800', fontSize: 76, lineHeight: 80, color: colors.text, letterSpacing: -2 },
  bigSm: { fontSize: 60, lineHeight: 64 },
  unit: { fontSize: 16, fontWeight: '700', color: colors.muted, marginBottom: 10 },
  track: { width: 84, height: 12, borderRadius: 6, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.accent },
});
