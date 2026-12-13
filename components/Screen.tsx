import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '@/constants/theme';
import Wordmark from '@/components/Wordmark';
import { useIsWide } from '@/hooks/useIsWide';

export { useIsWide };

export default function Screen({ children, maxWidth }: { children: React.ReactNode; maxWidth?: number }) {
  const insets = useSafeAreaInsets();
  const wide = useIsWide();
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + (wide ? space.xl : space.lg) }, wide && { paddingHorizontal: space.xl }]}
      keyboardShouldPersistTaps="handled">
      <View style={[styles.column, { maxWidth: maxWidth ?? (wide ? 1040 : 640) }]}>
        <Wordmark />
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: space.md, paddingBottom: space.xxl, alignItems: 'center' },
  column: { width: '100%' },
});
