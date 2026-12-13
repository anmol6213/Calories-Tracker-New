import React from 'react';
import { Image, StyleSheet, Text, View, type ImageStyle, type ViewStyle } from 'react-native';
import { Float } from '@/components/Anim';
import { colors } from '@/constants/theme';

// Free-to-use photos from Pexels (https://www.pexels.com/license/).
const px = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

function Photo({ id, w, style }: { id: number; w: number; style: ImageStyle }) {
  return <Image source={{ uri: px(id, w) }} resizeMode="cover" accessible={false} style={[styles.photo, style]} />;
}

function Chip({ pos, dot, text, dark }: { pos: ViewStyle; dot?: string; text: string; dark?: boolean }) {
  return (
    <Float period={2100 + text.length * 70} amp={dark ? 4 : 7} style={[styles.chip, dark && styles.chipDark, pos]}>
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.chipText, dark && { color: colors.accentText }]}>{text}</Text>
    </Float>
  );
}

/** Photo collage with floating example results. Decorative only. */
export default function FoodCollage() {
  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Photo id={1640777} w={900} style={{ left: 0, top: 0, width: '70%', height: '88%', borderRadius: 48 }} />
      <Photo id={4828250} w={600} style={{ right: 0, top: '8%', width: '46%', height: '38%', borderRadius: 34 }} />
      <Photo id={3794378} w={600} style={{ right: '4%', bottom: 0, width: '48%', height: '36%', borderRadius: 34 }} />
      <Chip pos={{ top: '6%', left: '-4%' }} dot={colors.protein} text="Protein 38 g" />
      <Chip pos={{ top: '50%', right: '-3%' }} dot={colors.carbs} text="Carbs 54 g" />
      <Chip pos={{ bottom: '24%', left: '2%' }} dot={colors.fat} text="Fat 22 g" />
      <Chip pos={{ bottom: '4%', left: '14%' }} text="Example · 520 kcal" dark />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', aspectRatio: 1, maxWidth: 520, alignSelf: 'center' },
  photo: { position: 'absolute', backgroundColor: colors.surface, borderWidth: 6, borderColor: colors.bg },
  chip: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(20,24,19,0.78)', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', shadowColor: '#000000', shadowOpacity: 0.14, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  chipDark: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.text },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
