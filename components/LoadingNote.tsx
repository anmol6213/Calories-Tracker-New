import React, { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { FadeIn } from '@/components/Motion';
import { type } from '@/constants/theme';

const LINES = ['Spotting everything on the plate…', 'Estimating portions…', 'Doing the nutrition maths…', 'Almost there…'];

/** Friendly rotating status line shown while a photo is analysed. */
export default function LoadingNote() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => Math.min(x + 1, LINES.length - 1)), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <FadeIn key={i}>
      <Text style={[type.small, { marginTop: 14 }]}>{LINES[i]}</Text>
    </FadeIn>
  );
}
