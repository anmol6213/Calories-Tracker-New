import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import BounceCards from '@/components/fx/BounceCards';
import { Chip, Sticker } from '@/components/FoodBits';
import { useMounted } from '@/hooks/useMounted';

// Free-to-use photos from Pexels (https://www.pexels.com/license/).
const px = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=500`;
const PHOTOS = [1640777, 4828250, 3794378, 3872373].map(px);

/** Springy fan of food photos (React Bits BounceCards) with chips and a sticker. Scales down on phones. */
export default function FoodCollageWeb() {
  const { width } = useWindowDimensions();
  const mounted = useMounted();
  const s = mounted ? Math.max(0.55, Math.min(1, (width - 80) / 440)) : 1;
  return (
    <View style={[styles.wrap, { height: 460 * s }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.cards, { paddingTop: 70 * s }]}>
        <BounceCards
          images={PHOTOS}
          containerWidth={440 * s}
          containerHeight={380 * s}
          cardSize={180 * s}
          spread={80 * s}
          rotation={9}
          arc={26 * s}
          borderWidth={Math.max(4, 6 * s)}
          radius={28 * s}
          bounciness={0.7}
          pushDistance={110 * s}
        />
      </View>
      <Sticker size={Math.round(124 * Math.max(0.78, s))} />
      <Chip pos={{ top: 0, left: 0 }} text="Protein 38 g" bg="#E6F7EC" fg="#14653A" />
      <Chip pos={{ bottom: 0, left: '2%' }} text="Carbs 54 g" bg="#E6F0FF" fg="#1B4F9C" />
      <Chip pos={{ bottom: 0, right: '2%' }} text="Fat 22 g" bg="#FFF3D1" fg="#7A5500" />
      <Chip pos={{ top: '16%', left: 0 }} text="Example · 520 kcal" bg="#1B1B1B" fg="#FFFFFF" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', maxWidth: 460, alignSelf: 'center' },
  cards: { alignItems: 'center' },
});
