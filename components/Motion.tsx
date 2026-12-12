import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, radius } from '@/constants/theme';

const native = Platform.OS !== 'web';

export function FadeIn({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 260, useNativeDriver: native }).start();
  }, [v]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

export function Skeleton({ height = 16, width = '100%' }: { height?: number; width?: number | `${number}%` }) {
  const v = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: native }),
        Animated.timing(v, { toValue: 0.5, duration: 700, useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return <Animated.View style={[styles.skel, { height, width, opacity: v }]} />;
}

export function ResultSkeleton() {
  return (
    <View accessibilityLabel="Analysing photo" accessibilityLiveRegion="polite" style={styles.group}>
      <Skeleton height={20} width="60%" />
      <Skeleton height={14} width="35%" />
      <Skeleton height={20} width="75%" />
      <Skeleton height={14} width="30%" />
      <Skeleton height={44} />
    </View>
  );
}

const styles = StyleSheet.create({
  skel: { backgroundColor: colors.border, borderRadius: radius.control - 4 },
  group: { gap: 12 },
});
