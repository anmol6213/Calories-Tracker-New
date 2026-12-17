import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, type StyleProp, type TextStyle, type View, type ViewStyle } from 'react-native';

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

/** Fades and rises in when scrolled into view (web). Elsewhere it plays right away. */
export function ScrollReveal({ children, style, delay = 0 }: P & { delay?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const ref = useRef<View>(null);
  useEffect(() => {
    const play = () => Animated.timing(v, { toValue: 1, duration: 650, delay, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start();
    const el = ref.current as unknown as Element | null;
    if (Platform.OS !== 'web' || !el || typeof IntersectionObserver === 'undefined') {
      play();
      return;
    }
    const io = new IntersectionObserver((es) => {
      if (es[0]?.isIntersecting) {
        play();
        io.disconnect();
      }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [v, delay]);
  return (
    <Animated.View ref={ref} style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [32, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Number that counts up to its value, and re-counts when the value changes. */
export function CountText({ value, style }: { value: number; style?: StyleProp<TextStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = v.addListener(({ value: x }) => setN(Math.round(x)));
    Animated.timing(v, { toValue: value, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [v, value]);
  return <Text style={style}>{n}</Text>;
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
