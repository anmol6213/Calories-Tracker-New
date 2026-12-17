import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { colors, fonts, radius, space, type } from '@/constants/theme';
import type { HistoryEntry } from '@/lib/schema';

type Props = { entries: HistoryEntry[]; onAdd: (name: string, kcal: number) => Promise<void>; onRelog: (e: HistoryEntry) => Promise<void> };

/** One-tap re-log of recent meals, plus a manual fallback when a photo isn't practical. */
export default function QuickAdd({ entries, onAdd, onRelog }: Props) {
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const recents = useMemo(() => {
    const seen = new Set<string>();
    return entries
      .filter((e) => {
        const k = e.items.map((i) => i.name.toLowerCase()).join('|');
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .slice(0, 4);
  }, [entries]);

  const flash = (ok: boolean, text: string) => {
    setMsg({ ok, text });
    setTimeout(() => setMsg(null), 2500);
  };

  const submit = async () => {
    const n = name.trim();
    const c = Number(kcal);
    if (!n) return flash(false, 'Give the food a name first.');
    if (!Number.isFinite(c) || c <= 0 || c > 5000) return flash(false, 'Enter calories between 1 and 5000.');
    try {
      await onAdd(n.slice(0, 80), Math.round(c));
      setName('');
      setKcal('');
      flash(true, 'Added to today.');
    } catch {
      flash(false, 'Couldn’t save that. Please try again.');
    }
  };

  const again = async (e: HistoryEntry) => {
    try {
      await onRelog(e);
      flash(true, 'Logged again.');
    } catch {
      flash(false, 'Couldn’t save that. Please try again.');
    }
  };

  return (
    <Card>
      <Text style={type.label}>Quick add</Text>
      {recents.length > 0 ? (
        <View style={styles.chips}>
          {recents.map((e) => (
            <Pressable key={e.id} accessibilityRole="button" accessibilityLabel={`Log again: ${e.items.map((i) => i.name).join(', ')}`} onPress={() => again(e)} style={styles.chip}>
              <Text style={styles.chipText} numberOfLines={1}>
                + {e.items[0]?.name ?? 'Meal'} · {e.totalCalories}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <View style={styles.row}>
        <TextInput value={name} onChangeText={setName} placeholder="Food, e.g. Banana" placeholderTextColor={colors.faint} maxLength={80} style={[styles.input, { flex: 1, minWidth: 140 }]} accessibilityLabel="Food name" />
        <TextInput value={kcal} onChangeText={setKcal} placeholder="kcal" placeholderTextColor={colors.faint} keyboardType="numeric" maxLength={4} style={[styles.input, { width: 84 }]} accessibilityLabel="Calories" />
        <Button label="Add" small onPress={submit} />
      </View>
      {msg ? (
        <Text accessibilityLiveRegion="polite" style={[type.small, { color: msg.ok ? colors.accent : colors.danger, marginTop: space.sm }]}>
          {msg.text}
        </Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: space.sm },
  chip: { maxWidth: '100%', backgroundColor: colors.accentSoft, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { fontFamily: fonts.body, fontSize: 13, fontWeight: '600', color: colors.accentDark },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: space.md },
  input: { minHeight: 38, borderWidth: 1, borderColor: colors.border, borderRadius: radius.control, paddingHorizontal: 12, fontFamily: fonts.body, fontSize: 15, color: colors.text, backgroundColor: colors.bg },
});
