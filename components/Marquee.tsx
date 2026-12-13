import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/theme';

const WORDS = ['Breakfast', 'Pasta', 'Sushi', 'Biryani', 'Tacos', 'Salads', 'Ramen', 'Dosa', 'Burgers', 'Poke bowls', 'Pizza', 'Dal'];
const native = Platform.OS !== 'web';

function Set({ onWidth }: { onWidth?: (w: number) => void }) {
  return (
    <View style={styles.set} onLayout={onWidth ? (e) => onWidth(e.nativeEvent.layout.width) : undefined}>
      {WORDS.map((w) => (
        <View key={w} style={styles.item}>
          <Text style={styles.word}>{w}</Text>
          <View style={styles.dot} />
        </View>
      ))}
    </View>
  );
}

/** Slow, endless ticker of foods. Decorative. */
export default function Marquee() {
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!w) return;
    x.setValue(0);
    const loop = Animated.loop(Animated.timing(x, { toValue: -w, duration: w * 30, easing: Easing.linear, useNativeDriver: native }));
    loop.start();
    return () => loop.stop();
  }, [w, x]);
  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.track, { transform: [{ translateX: x }] }]}>
        <Set onWidth={setW} />
        <Set />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden', borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 14, marginBottom: 32 },
  track: { flexDirection: 'row', alignSelf: 'flex-start' },
  set: { flexDirection: 'row', flexShrink: 0 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 28, marginRight: 28 },
  word: { fontSize: 15, fontWeight: '700', color: colors.muted, letterSpacing: 1.4, textTransform: 'uppercase' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accent },
});
