import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, RadialGradient, Defs, Stop } from 'react-native-svg';
import { colors } from '@/constants/theme';

const KATORI = [
  { x: 200, y: 92, c: '#E8A41E' },
  { x: 308, y: 190, c: '#3F8A4F' },
  { x: 200, y: 288, c: '#FBF8F0' },
  { x: 92, y: 190, c: '#EBC2D2' },
];
const SPOTS = [[178, 172], [214, 168], [196, 204], [226, 198], [172, 206]];

function Chip({ pos, dot, text, dark }: { pos: ViewStyle; dot?: string; text: string; dark?: boolean }) {
  return (
    <View style={[styles.chip, dark && styles.chipDark, pos]}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.chipText, dark && { color: colors.cream }]}>{text}</Text>
    </View>
  );
}

/** Hand-built illustrated thali with floating example results. Decorative only. */
export default function ThaliHero() {
  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 400 400">
        <Defs>
          <RadialGradient id="plate" cx="50%" cy="38%" r="68%">
            <Stop offset="0" stopColor="#F6F3EC" />
            <Stop offset="1" stopColor="#CBC3AF" />
          </RadialGradient>
        </Defs>
        <Ellipse cx="200" cy="384" rx="150" ry="12" fill="#1B1712" opacity={0.1} />
        <Circle cx="200" cy="190" r="184" fill="url(#plate)" />
        <Circle cx="200" cy="190" r="168" fill="none" stroke="#B9B09A" strokeWidth="2" />
        <Circle cx="200" cy="190" r="150" fill="#EFEBE1" stroke="#D6CFBD" strokeWidth="2" />
        <Circle cx="200" cy="190" r="50" fill="#E8C48C" stroke="#C99A58" strokeWidth="3" />
        {SPOTS.map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={4 + (i % 2)} fill="#9A6A32" opacity={0.55} />
        ))}
        {KATORI.map((k, i) => (
          <G key={i}>
            <Circle cx={k.x} cy={k.y} r="40" fill="#DAD4C5" stroke="#B8B09B" strokeWidth="2" />
            <Circle cx={k.x} cy={k.y} r="31" fill={k.c} />
            <Circle cx={k.x - 10} cy={k.y - 11} r="7" fill="#FFFFFF" opacity={0.35} />
          </G>
        ))}
        <Path d="M184 82 q16 -10 32 0 q-16 12 -32 0" fill="none" stroke="#F6D27A" strokeWidth="3" strokeLinecap="round" />
        {[[298, 182], [316, 196], [304, 204]].map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r="5" fill="#D9432B" />
        ))}
        {[[190, 280], [208, 292], [196, 298], [212, 278]].map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r="3" fill="#E4DCC8" />
        ))}
      </Svg>
      <Chip pos={{ top: '6%', left: '-4%' }} dot={colors.turmeric} text="Dal tadka · 180 kcal" />
      <Chip pos={{ top: '40%', right: '-6%' }} dot={colors.cilantro} text="Bhaji · 140 kcal" />
      <Chip pos={{ bottom: '10%', left: '-2%' }} dot="#C99A58" text="Roti × 2 · 210 kcal" />
      <Chip pos={{ bottom: '-2%', right: '6%' }} text="Example · 595 kcal" dark />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 1, maxWidth: 460, alignSelf: 'center' },
  chip: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: colors.border, shadowColor: '#1B1712', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  chipDark: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.text },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
