import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, type ViewStyle } from 'react-native';
import { Float } from '@/components/Anim';
import { fonts } from '@/constants/theme';

const native = Platform.OS !== 'web';

/** Flat round sticker that wobbles slowly. */
export function Sticker({ size = 124 }: { size?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const t = { duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: native };
    const loop = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, ...t }), Animated.timing(v, { toValue: 0, ...t })]));
    loop.start();
    return () => loop.stop();
  }, [v]);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '-4deg'] });
  const tx = [styles.stickerText, { fontSize: Math.max(10, Math.round(size * 0.113)), lineHeight: Math.round(size * 0.145) }];
  return (
    <Animated.View style={[styles.sticker, { width: size, height: size, borderRadius: size / 2, transform: [{ rotate }] }]}>
      <Text style={tx}>PHOTO IN.</Text>
      <Text style={tx}>CALORIES OUT.</Text>
    </Animated.View>
  );
}

export function Chip({ pos, text, bg, fg }: { pos: ViewStyle; text: string; bg: string; fg: string }) {
  return (
    <Float period={2100 + text.length * 70} amp={5} style={[styles.chip, { backgroundColor: bg }, pos]}>
      <Text style={[styles.chipText, { color: fg }]}>{text}</Text>
    </Float>
  );
}

const styles = StyleSheet.create({
  sticker: { position: 'absolute', right: '0%', top: '-2%', width: 124, height: 124, borderRadius: 62, backgroundColor: '#7BCB8A', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  stickerText: { fontFamily: fonts.display, fontWeight: '800', fontSize: 14, lineHeight: 18, letterSpacing: 0.5, color: '#0B3D1F' },
  chip: { position: 'absolute', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, zIndex: 50 },
  chipText: { fontSize: 14, fontWeight: '700' },
});
