import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';

const native = Platform.OS !== 'web';
type P = { children?: React.ReactNode; style?: StyleProp<ViewStyle> };

/** Fades and rises into place once on mount. */
export function Reveal({ children, style, delay = 0 }: P & { delay?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 650, delay, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
  }, [v, delay]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Gentle endless bobbing, for floating chips. */
export function Float({ children, style, amp = 7, period = 2400 }: P & { amp?: number; period?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const t = { duration: period, easing: Easing.inOut(Easing.sin), useNativeDriver: native };
    const loop = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, ...t }), Animated.timing(v, { toValue: 0, ...t })]));
    loop.start();
    return () => loop.stop();
  }, [v, period]);
  return <Animated.View style={[style, { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-amp, amp] }) }] }]}>{children}</Animated.View>;
}
