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

function Chip({ pos, dot, text, hot }: { pos: ViewStyle; dot?: string; text: string; hot?: boolean }) {
  return (
    <Float period={2100 + text.length * 70} amp={5} style={[styles.chip, hot && styles.chipHot, pos]}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.chipText, hot && { color: '#FFFFFF' }]}>{text}</Text>
    </Float>
  );
}

/** Arch-framed photo, a round cut-out, a sticker and flat example chips. Decorative only. */
export default function FoodCollage() {
  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image source={{ uri: px(1640777, 900) }} resizeMode="cover" accessible={false} style={styles.arch} />
      <Image source={{ uri: px(3794378, 500) }} resizeMode="cover" accessible={false} style={styles.round} />
      <Sticker />
      <Chip pos={{ top: '44%', right: '-2%' }} dot={colors.protein} text="Protein 38 g" />
      <Chip pos={{ top: '57%', right: '5%' }} dot={colors.carbs} text="Carbs 54 g" />
      <Chip pos={{ top: '70%', right: '-3%' }} dot={colors.fat} text="Fat 22 g" />
      <Chip pos={{ bottom: '2%', left: '30%' }} text="Example · 520 kcal" hot />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 1, maxWidth: 480, alignSelf: 'center' },
  arch: { position: 'absolute', left: '8%', top: 0, width: '72%', height: '100%', borderTopLeftRadius: 999, borderTopRightRadius: 999, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, backgroundColor: colors.inkSoft },
  round: { position: 'absolute', left: 0, bottom: '6%', width: '34%', aspectRatio: 1, borderRadius: 999, borderWidth: 6, borderColor: colors.ink, backgroundColor: colors.inkSoft },
  sticker: { position: 'absolute', right: '2%', top: '4%', width: 124, height: 124, borderRadius: 62, backgroundColor: colors.turmeric, alignItems: 'center', justifyContent: 'center' },
  stickerText: { fontFamily: fonts.display, fontWeight: '800', fontSize: 14, lineHeight: 18, letterSpacing: 0.5, color: colors.text },
  chip: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999 },
  chipHot: { backgroundColor: colors.accent },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.text },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
