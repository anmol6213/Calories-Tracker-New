import { useFocusEffect } from 'expo-router';
import Head from 'expo-router/head';
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '@/components/Button';
import Screen from '@/components/Screen';
import { colors, radius, space, type } from '@/constants/theme';
import { clearHistory, groupByDay, loadHistory, removeEntry } from '@/lib/history';
import type { HistoryEntry } from '@/lib/schema';

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const dayLabel = (key: string) => new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

export default function HistoryScreen() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);

  const refresh = useCallback(() => {
    loadHistory().then(setEntries);
  }, []);
  useFocusEffect(refresh);

  const groups = groupByDay(entries);

  return (
    <Screen>
      <Head>
        <title>History – Calories Tracker</title>
        <meta name="robots" content="noindex" />
      </Head>
      <Text accessibilityRole="header" style={[type.h1, styles.title]}>
        History
      </Text>
      <Text style={[type.small, styles.note]}>Saved only on this device.</Text>

      {groups.length === 0 ? <Text style={type.body}>Nothing saved yet. Scan a meal and choose “Save to today”.</Text> : null}

      {groups.map((g) => (
        <View key={g.day} style={styles.group}>
          <View style={styles.groupHead}>
            <Text style={type.h2}>{dayLabel(g.day)}</Text>
            <Text style={type.h2}>{g.total} kcal</Text>
          </View>
          {g.entries.map((e) => (
            <View key={e.id} style={styles.entry}>
              <View style={styles.entryText}>
                <Text style={type.body}>{e.items.map((i) => i.name).join(', ')}</Text>
                <Text style={type.small}>
                  {time(e.createdAt)} · {e.totalCalories} kcal
                </Text>
              </View>
              <Button label="Delete" variant="secondary" onPress={() => removeEntry(e.id).then(refresh)} />
            </View>
          ))}
        </View>
      ))}

      {entries.length > 0 ? (
        <View style={styles.clear}>
          {confirmClear ? (
            <View style={styles.row}>
              <Button
                label="Confirm delete all"
                variant="danger"
                flex
                onPress={() =>
                  clearHistory().then(() => {
                    setConfirmClear(false);
                    refresh();
                  })
                }
              />
              <Button label="Cancel" variant="secondary" flex onPress={() => setConfirmClear(false)} />
            </View>
          ) : (
            <Button label="Delete all history" variant="secondary" onPress={() => setConfirmClear(true)} />
          )}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: space.xs },
  note: { marginBottom: space.lg },
  group: { marginBottom: space.lg },
  groupHead: { flexDirection: 'row', justifyContent: 'space-between', paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  entry: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: colors.border, borderRadius: radius },
  entryText: { flex: 1 },
  clear: { marginTop: space.md },
  row: { flexDirection: 'row', gap: space.sm },
});
