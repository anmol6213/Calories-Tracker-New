import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { ScrollReveal } from '@/components/Anim';
import { useIsWide } from '@/hooks/useIsWide';
import { colors, fonts, radius, space, type } from '@/constants/theme';

const STEPS = ['Snap a photo of your meal', 'Check each item and portion', 'Save it and watch the day fill up'];

function Tile({ title, body, style, delay }: { title: string; body: string; style?: StyleProp<ViewStyle>; delay?: number }) {
  return (
    <ScrollReveal delay={delay} style={style}>
      <View style={[styles.tile, styles.grow]}>
        <Text style={styles.tileTitle}>{title}</Text>
        <Text style={type.small}>{body}</Text>
      </View>
    </ScrollReveal>
  );
}

export default function HowItWorks() {
  const wide = useIsWide();
  const row = [styles.row, wide && styles.rowWide];
  return (
    <View style={styles.wrap}>
      <ScrollReveal>
        <Text style={type.label}>How it works</Text>
        <Text style={[type.display, styles.heading]}>Snap. Check. Track.</Text>
      </ScrollReveal>
      <View style={row}>
        <ScrollReveal style={wide && { flex: 1.3 }}>
          <View style={[styles.tile, styles.hot, styles.grow]}>
            {STEPS.map((s, i) => (
              <View key={s} style={styles.step}>
                <Text style={styles.stepN}>{i + 1}</Text>
                <Text style={styles.stepT}>{s}</Text>
              </View>
            ))}
          </View>
        </ScrollReveal>
        <View style={[styles.col, wide && { flex: 1 }]}>
          <Tile delay={90} title="Private by default" body="No account needed, and your photos aren’t stored." />
          <Tile delay={180} title="Any cuisine" body="From pasta and sushi to dal and tacos." />
        </View>
      </View>
      <View style={row}>
        <Tile delay={0} title="Fix anything in a tap" body="Change a portion or correct a dish when the guess is off." style={wide && { flex: 1 }} />
        <Tile delay={120} title="Your day at a glance" body="A daily ring and diary show what’s left of your goal." style={wide && { flex: 1 }} />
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
  grow: { flexGrow: 1 },
  tile: { backgroundColor: colors.card, borderRadius: radius.card + 6, padding: space.lg, borderWidth: 1, borderColor: colors.border, gap: 8 },
  tileTitle: { fontSize: 19, fontWeight: '800', color: colors.text },
  hot: { backgroundColor: colors.accent, borderColor: colors.accent, gap: space.md, justifyContent: 'center' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepN: { width: 30, height: 30, borderRadius: 15, overflow: 'hidden', textAlign: 'center', lineHeight: 30, fontSize: 14, fontWeight: '800', color: colors.text, backgroundColor: 'rgba(27,27,27,0.12)' },
  stepT: { flex: 1, fontFamily: fonts.display, fontWeight: '800', fontSize: 22, lineHeight: 28, color: colors.text, letterSpacing: -0.5 },
});
