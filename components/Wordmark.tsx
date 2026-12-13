import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/constants/theme';

export default function Wordmark({ flush }: { flush?: boolean }) {
  return (
    <View style={[styles.row, flush && { marginBottom: 0 }]} accessibilityRole="text" accessibilityLabel="Calories Tracker">
      <View style={styles.mark}>
        <View style={[styles.dot, { backgroundColor: colors.accent }]} />
        <View style={[styles.dot, { backgroundColor: colors.turmeric }]} />
        <View style={[styles.dot, { backgroundColor: colors.cilantro }]} />
        <View style={[styles.dot, { backgroundColor: colors.beet }]} />
      </View>
      <Text style={styles.text}>
        Calories <Text style={styles.italic}>Tracker</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  mark: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, flexDirection: 'row', flexWrap: 'wrap', padding: 3, gap: 2, justifyContent: 'center', alignContent: 'center' },
  dot: { width: 7, height: 7, borderRadius: 4 },
  text: { fontFamily: fonts.display, fontWeight: '400', fontSize: 18, color: colors.text, letterSpacing: -0.3 },
  italic: { fontFamily: fonts.italic, fontWeight: '400', color: colors.accent },
});
