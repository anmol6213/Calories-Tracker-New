import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useIsWide } from '@/hooks/useIsWide';
import { colors, radius, space, type } from '@/constants/theme';

const STEPS = [
  { n: '1', title: 'Snap', body: 'Take or upload a photo of your meal. Any cuisine, any plate.' },
  { n: '2', title: 'Check', body: 'Review each item, adjust the portion, or correct a dish in a tap.' },
  { n: '3', title: 'Track', body: 'Save it to your diary and watch the day fill up.' },
];

export default function HowItWorks() {
  const wide = useIsWide();
  return (
    <View style={styles.wrap}>
      <Text style={type.label}>How it works</Text>
      <View style={[styles.row, wide && styles.rowWide]}>
        {STEPS.map((s) => (
          <View key={s.n} style={[styles.card, wide && styles.cardWide]}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{s.n}</Text>
            </View>
            <Text style={styles.title}>{s.title}</Text>
            <Text style={type.small}>{s.body}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: space.xxl, gap: space.md },
  row: { gap: space.md },
  rowWide: { flexDirection: 'row' },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: space.lg, gap: 6 },
  cardWide: { flex: 1 },
  badge: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  badgeText: { fontSize: 15, fontWeight: '800', color: colors.accent },
  title: { ...type.h2, fontSize: 20 },
});
