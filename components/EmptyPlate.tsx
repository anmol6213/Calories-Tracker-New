import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';

const SIZE = 132;
const KATORI = [
  { x: 0.5, y: 0.24, c: '#F3C9BD' },
  { x: 0.76, y: 0.5, c: '#F6DFA6' },
  { x: 0.5, y: 0.76, c: '#C7DEC9' },
  { x: 0.24, y: 0.5, c: '#E2C3D4' },
];

/** Decorative empty thali for the empty state. */
export default function EmptyPlate() {
  return (
    <View style={styles.plate} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.well} />
      {KATORI.map((k, i) => (
        <View key={i} style={[styles.katori, { left: SIZE * k.x - 17, top: SIZE * k.y - 17, backgroundColor: k.c }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  plate: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: '#E9DFCB', borderWidth: 2, borderColor: '#D3C4A6' },
  well: { position: 'absolute', left: 7, top: 7, right: 7, bottom: 7, borderRadius: SIZE / 2, backgroundColor: '#F4ECDB', borderWidth: 1, borderColor: '#D9CCB1' },
  katori: { position: 'absolute', width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: colors.card },
});
