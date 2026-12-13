import { Link, usePathname } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Wordmark from '@/components/Wordmark';
import { colors, space } from '@/constants/theme';

const LINKS = [
  { href: '/', label: 'Today' },
  { href: '/history', label: 'History' },
  { href: '/about', label: 'About' },
] as const;

/** Desktop top bar. Phones keep the bottom tabs. */
export default function TopNav() {
  const path = usePathname();
  return (
    <View style={styles.bar}>
      <View style={styles.inner}>
        <Wordmark flush />
        <View style={styles.links}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} style={[styles.link, path === l.href && styles.linkOn]}>
              {l.label}
            </Link>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: 'rgba(255,252,248,0.92)', alignItems: 'center', paddingHorizontal: space.xl },
  inner: { width: '100%', maxWidth: 1180, height: 68, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  links: { flexDirection: 'row', gap: 6 },
  link: { fontSize: 15, fontWeight: '700', color: colors.muted, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, overflow: 'hidden' },
  linkOn: { backgroundColor: colors.accent, color: colors.accentText },
});
