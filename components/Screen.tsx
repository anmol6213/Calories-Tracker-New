import React from 'react';
import { Platform, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '@/constants/theme';
import TopNav from '@/components/TopNav';
import Wordmark from '@/components/Wordmark';
import { useIsWide } from '@/hooks/useIsWide';

export { useIsWide };

const GLOW = 'radial-gradient(900px 520px at 88% -8%, rgba(190,235,90,0.32), transparent 60%), radial-gradient(700px 480px at -5% 6%, rgba(23,128,63,0.10), transparent 60%)';

export default function Screen({ children, maxWidth }: { children: React.ReactNode; maxWidth?: number }) {
  const insets = useSafeAreaInsets();
  const wide = useIsWide();
  const glow = Platform.OS === 'web' ? ({ backgroundImage: GLOW } as unknown as ViewStyle) : null;
  return (
    <View style={styles.root}>
    {wide ? <TopNav /> : null}
    <ScrollView
      style={[styles.scroll, glow]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + (wide ? space.xl : space.lg) }, wide && { paddingHorizontal: space.xl }]}
      keyboardShouldPersistTaps="handled">
      <View style={[styles.column, { maxWidth: maxWidth ?? (wide ? 1180 : 640) }]}>
        {wide ? null : <Wordmark />}
        {children}
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: space.md, paddingBottom: space.xxl, alignItems: 'center' },
  column: { width: '100%' },
});
