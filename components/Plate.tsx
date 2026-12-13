import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { BUBBLE_COLORS, colors, fonts } from '@/constants/theme';
import { layoutPlate, shortName } from '@/lib/plate';
import type { FoodItem } from '@/lib/schema';

const native = Platform.OS !== 'web';
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const DARK_TEXT = new Set<string>([colors.turmeric]);

function BubbleView({ index, color, x, y, r, label, kcal }: { index: number; color: string; x: number; y: number; r: number; label: string; kcal: number }) {
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, delay: 120 + index * 80, friction: 7, tension: 60, useNativeDriver: native }),
      Animated.timing(opacity, { toValue: 1, delay: 120 + index * 80, duration: 220, useNativeDriver: native }),
    ]).start();
  }, [index, opacity, scale]);

  const textColor = DARK_TEXT.has(color) ? colors.ink : colors.cream;
  const showName = r >= 30;
  const nameChars = Math.max(4, Math.floor((r * 1.5) / 6.5));

  return (
    <Animated.View style={[styles.bubble, { left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: color, opacity, transform: [{ scale }] }]}>
      <View style={[styles.bubbleInner, { borderRadius: r }]}>
        {showName ? (
          <Text style={[styles.bName, { color: textColor, fontSize: clamp(r * 0.26, 10, 14) }]} numberOfLines={2}>
            {shortName(label, nameChars * 2)}
          </Text>
        ) : null}
        <Text style={[styles.bKcal, { color: textColor, fontSize: clamp(r * 0.34, 11, 18) }]}>{kcal}</Text>
        {r >= 30 ? <Text style={[styles.bUnit, { color: textColor }]}>kcal</Text> : null}
      </View>
    </Animated.View>
  );
}

export default function Plate({ items }: { items: FoodItem[] }) {
  const [width, setWidth] = useState(0);
  const size = Math.min(width || 300, 360);
  const bubbles = useMemo(() => layoutPlate(items, size), [items, size]);
  const onLayout = (e: LayoutChangeEvent) => setWidth(Math.round(e.nativeEvent.layout.width));

  const summary = `Plate with ${items.map((i) => `${i.name}, ${i.calories} kilocalories`).join('; ')}`;

  return (
    <View style={styles.wrap} onLayout={onLayout} accessible accessibilityLabel={summary} accessibilityRole="image">
      <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2 }]}>
        <View style={[styles.rim, { borderRadius: size / 2, margin: size * 0.035 }]}>
          <View style={[styles.well, { borderRadius: size / 2 }]} />
        </View>
        {bubbles.map((b, i) => (
          <BubbleView key={b.key} index={i} color={BUBBLE_COLORS[i % BUBBLE_COLORS.length]} x={size / 2 + b.x} y={size / 2 + b.y} r={b.r} label={b.label} kcal={b.kcal} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', alignItems: 'center', marginVertical: 8 },
  plate: {
    backgroundColor: '#E9DFCB',
    borderWidth: 2,
    borderColor: '#D3C4A6',
    ...(Platform.OS === 'web'
      ? ({ boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.8), 0 10px 24px rgba(42,26,20,0.14)' } as object)
      : { shadowColor: '#2A1A14', shadowOpacity: 0.14, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 4 }),
  },
  rim: { ...StyleSheet.absoluteFillObject, borderWidth: 1, borderColor: '#D9CCB1' },
  well: { ...StyleSheet.absoluteFillObject, backgroundColor: '#F4ECDB' },
  bubble: {
    position: 'absolute',
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 4px 10px rgba(42,26,20,0.22), inset 0 -4px 8px rgba(0,0,0,0.12), inset 0 3px 6px rgba(255,255,255,0.25)' } as object)
      : { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 3 }),
  },
  bubbleInner: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  bName: { fontWeight: '700', textAlign: 'center', lineHeight: 14 },
  bKcal: { fontFamily: fonts.display, fontWeight: '400', textAlign: 'center', letterSpacing: -0.3 },
  bUnit: { fontSize: 9, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', opacity: 0.85 },
});
