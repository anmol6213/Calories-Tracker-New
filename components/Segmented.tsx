import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/constants/theme';

type Props<T extends string | number> = {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
};

export default function Segmented<T extends string | number>({ options, value, onChange, label }: Props<T>) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => onChange(o.value)}
            style={[styles.item, active && styles.active]}>
            <Text numberOfLines={1} style={[styles.text, active && styles.textActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.control, borderWidth: 1, borderColor: colors.border, padding: 3, gap: 3 },
  item: { flex: 1, minHeight: 36, borderRadius: radius.control - 3, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2, minWidth: 0 },
  active: { backgroundColor: colors.ink },
  text: { fontSize: 12.5, fontWeight: '600', color: colors.muted },
  textActive: { color: colors.cream },
});
