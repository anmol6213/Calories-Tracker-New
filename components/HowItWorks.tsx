import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useIsWide } from '@/hooks/useIsWide';
import { colors, fonts, radius, space, type } from '@/constants/theme';

const STEPS = ['Snap a photo of your meal', 'Check each item and portion', 'Save it and watch the day fill up'];

function Tile({ title, body, style }: { title: string; body: string; style?: StyleProp<ViewStyle> }) {
  return (
    <LinearGradient colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.02)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.tile, style]}>
      <Text style={styles.tileTitle}>{title}</Text>
      <Text style={type.small}>{body}</Text>
    </LinearGradient>
  );
}

export default function HowItWorks() {
  const wide = useIsWide();
  const row = [styles.row, wide && styles.rowWide];
  return (
    <View style={styles.wrap}>
      <Text style={type.label}>How it works</Text>
      <Text style={[type.display, styles.heading]}>Snap. Check. Track.</Text>
      <View style={row}>
        <LinearGradient colors={['#DFFF7A', '#B4E93A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.tile, styles.lime, wide && { flex: 1.3 }]}>
          {STEPS.map((s, i) => (
            <View key={s} style={styles.step}>
              <Text style={styles.stepN}>{i + 1}</Text>
              <Text style={styles.stepT}>{s}</Text>
            </View>
          ))}
        </LinearGradient>
        <View style={[styles.col, wide && { flex: 1 }]}>
          <Tile title="Private by default" body="No account needed, and your photos aren’t stored." />
          <Tile title="Any cuisine" body="From pasta and sushi to dal and tacos." />
        </View>
      </View>
      <View style={row}>
        <Tile title="Fix anything in a tap" body="Change a portion or correct a dish when the guess is off." style={wide && { flex: 1 }} />
        <Tile title="Your day at a glance" body="A daily ring and diary show what’s left of your goal." style={wide && { flex: 1 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: space.xxl, gap: space.md },
  heading: { marginBottom: space.sm },
  row: { gap: space.md },
  rowWide: { flexDirection: 'row' },
  col: { gap: space.md },
  tile: { borderRadius: radius.card + 6, padding: space.lg, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', gap: 8, overflow: 'hidden' },
  tileTitle: { fontSize: 19, fontWeight: '800', color: colors.text },
  lime: { borderColor: 'transparent', gap: space.md, justifyContent: 'center' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepN: { width: 30, height: 30, borderRadius: 15, overflow: 'hidden', textAlign: 'center', lineHeight: 30, fontSize: 14, fontWeight: '800', color: colors.accentText, backgroundColor: 'rgba(14,17,13,0.14)' },
  stepT: { flex: 1, fontFamily: fonts.display, fontWeight: '800', fontSize: 22, lineHeight: 28, color: colors.accentText, letterSpacing: -0.5 },
});
