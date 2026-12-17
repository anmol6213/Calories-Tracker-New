import React from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { Chip, Sticker } from '@/components/FoodBits';
import FoodCollageWeb from '@/components/FoodCollageWeb';
import { colors } from '@/constants/theme';

// Free-to-use photos from Pexels (https://www.pexels.com/license/).
const px = (id: number, w: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

/** Web gets the springy BounceCards fan; phones get three round photos. */
export default function FoodCollage() {
  if (Platform.OS === 'web') return <FoodCollageWeb />;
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
});
