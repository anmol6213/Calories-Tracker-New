import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Float } from '@/components/Anim';
import { colors, fonts } from '@/constants/theme';

// Free-to-use photos from Pexels (https://www.pexels.com/license/).
const px = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const native = Platform.OS !== 'web';

/** Flat round sticker that wobbles slowly. */
function Sticker() {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const t = { duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: native };
    const loop = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, ...t }), Animated.timing(v, { toValue: 0, ...t })]));
    loop.start();
    return () => loop.stop();
  }, [v]);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['-14deg', '-4deg'] });
  return (
    <Animated.View style={[styles.sticker, { transform: [{ rotate }] }]}>
      <Text style={styles.stickerText}>PHOTO IN.</Text>
      <Text style={styles.stickerText}>CALORIES OUT.</Text>
    </Animated.View>
  );
}

function Chip({ pos, text, bg, fg }: { pos: ViewStyle; text: string; bg: string; fg: string }) {
  return (
    <Float period={2100 + text.length * 70} amp={5} style={[styles.chip, { backgroundColor: bg }, pos]}>
      <Text style={[styles.chipText, { color: fg }]}>{text}</Text>
    </Float>
  );
}

/** Round food photos with pastel chips and a sticker. Decorative only. */
export default function FoodCollage() {
  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image source={{ uri: px(1640777, 900) }} resizeMode="cover" accessible={false} style={[styles.round, styles.main]} />
      <Image source={{ uri: px(3794378, 500) }} resizeMode="cover" accessible={false} style={[styles.round, styles.second]} />
      <Image source={{ uri: px(4828250, 400) }} resizeMode="cover" accessible={false} style={[styles.round, styles.third]} />
      <Sticker />
      <Chip pos={{ top: '24%', left: '-4%' }} text="Protein 38 g" bg="#E6F7EC" fg="#14653A" />
      <Chip pos={{ top: '36%', right: '-3%' }} text="Carbs 54 g" bg="#E6F0FF" fg="#1B4F9C" />
      <Chip pos={{ bottom: '22%', left: '26%' }} text="Fat 22 g" bg="#FFF3D1" fg="#7A5500" />
      <Chip pos={{ bottom: '0%', right: '8%' }} text="Example · 520 kcal" bg="#1B1B1B" fg="#FFFFFF" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 1, maxWidth: 480, alignSelf: 'center' },
  round: { position: 'absolute', aspectRatio: 1, borderRadius: 999, backgroundColor: colors.surface },
  main: { left: '4%', top: '6%', width: '70%', borderWidth: 8, borderColor: colors.accent },
  second: { right: 0, top: '48%', width: '38%', borderWidth: 6, borderColor: colors.turmeric },
  third: { left: 0, bottom: '2%', width: '28%', borderWidth: 6, borderColor: '#7BCB8A' },
  sticker: { position: 'absolute', right: '2%', top: '0%', width: 124, height: 124, borderRadius: 62, backgroundColor: '#7BCB8A', alignItems: 'center', justifyContent: 'center' },
  stickerText: { fontFamily: fonts.display, fontWeight: '800', fontSize: 14, lineHeight: 18, letterSpacing: 0.5, color: '#0B3D1F' },
  chip: { position: 'absolute', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 },
  chipText: { fontSize: 14, fontWeight: '700' },
});
