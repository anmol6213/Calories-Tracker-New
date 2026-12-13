import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, Platform, StyleSheet, Text, View, type ImageStyle, type ViewStyle } from 'react-native';
import { Float } from '@/components/Anim';
import { colors } from '@/constants/theme';

// Free-to-use photos from Pexels (https://www.pexels.com/license/).
const px = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const glow: ViewStyle =
  Platform.OS === 'web'
    ? ({ backgroundImage: 'radial-gradient(closest-side, rgba(198,245,74,0.28), transparent)' } as unknown as ViewStyle)
    : { backgroundColor: 'rgba(198,245,74,0.06)' };

function Photo({ id, w, style }: { id: number; w: number; style: ImageStyle }) {
  return <Image source={{ uri: px(id, w) }} resizeMode="cover" accessible={false} style={[styles.photo, style]} />;
}

function Chip({ pos, dot, text, lime }: { pos: ViewStyle; dot?: string; text: string; lime?: boolean }) {
  const inner = (
    <>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.chipText, lime && { color: colors.accentText }]}>{text}</Text>
    </>
  );
  return (
    <Float period={2100 + text.length * 70} amp={lime ? 4 : 7} style={[styles.chip, pos]}>
      {lime ? (
        <LinearGradient colors={['#DFFF7A', '#B4E93A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.inner}>
          {inner}
        </LinearGradient>
      ) : (
        <BlurView intensity={40} tint="dark" style={[styles.inner, styles.glass]}>
          {inner}
        </BlurView>
      )}
    </Float>
  );
}

/** Photo collage with glass chips showing an example result. Decorative only. */
export default function FoodCollage() {
  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.glow, glow]} />
      <Photo id={1640777} w={900} style={{ left: 0, top: 0, width: '70%', height: '88%', borderRadius: 48 }} />
      <LinearGradient pointerEvents="none" colors={['rgba(14,17,13,0)', 'rgba(14,17,13,0.7)']} style={styles.fade} />
      <Photo id={4828250} w={600} style={{ right: 0, top: '8%', width: '46%', height: '38%', borderRadius: 34 }} />
      <Photo id={3794378} w={600} style={{ right: '4%', bottom: 0, width: '48%', height: '36%', borderRadius: 34 }} />
      <Chip pos={{ top: '6%', left: '-4%' }} dot={colors.protein} text="Protein 38 g" />
      <Chip pos={{ top: '50%', right: '-3%' }} dot={colors.carbs} text="Carbs 54 g" />
      <Chip pos={{ bottom: '24%', left: '2%' }} dot={colors.fat} text="Fat 22 g" />
      <Chip pos={{ bottom: '4%', left: '14%' }} text="Example · 520 kcal" lime />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 1, maxWidth: 520, alignSelf: 'center' },
  glow: { position: 'absolute', left: '-10%', top: '-10%', width: '120%', height: '120%', borderRadius: 999 },
  photo: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 6, borderColor: colors.bg },
  fade: { position: 'absolute', left: 0, top: '58%', width: '70%', height: '30%', borderBottomLeftRadius: 48, borderBottomRightRadius: 48 },
  chip: { position: 'absolute', borderRadius: 999, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9 },
  glass: { backgroundColor: 'rgba(20,24,19,0.45)' },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.text },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
