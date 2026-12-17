import React from 'react';
import { Platform } from 'react-native';
import ClickSpark from '@/components/fx/ClickSpark';

/** Click sparks (React Bits). Web only; on phones children render untouched. */
export default function Sparks({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <ClickSpark sparkColor={['#FF7A1A', '#FFC24D', '#4FAE63']} sparkCount={12} sparkRadius={34} shape="star" style={{ display: 'flex', flexDirection: 'column' }}>
      {children}
    </ClickSpark>
  );
}
