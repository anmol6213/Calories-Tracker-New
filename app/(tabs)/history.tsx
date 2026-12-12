import { useFocusEffect } from 'expo-router';
import Head from 'expo-router/head';
import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import Screen, { useIsWide } from '@/components/Screen';
import WeekChart from '@/components/WeekChart';
import { colors, space, type } from '@/constants/theme';
import { clearHistory, groupByDay, loadHistory, removeEntry } from '@/lib/history';
import { MEAL_LABEL, recentDays } from '@/lib/nutrition';
import type { HistoryEntry } from '@/lib/schema';
import { DEFAULT_GOAL, loadGoal } from '@/lib/settings';

const time = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const dayLabel = (key: string) => new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });

export default function HistoryScreen() {
  const wide = useIsWide();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [goal, setGoal] = useState(DEFAULT_GOAL);
  const [confirmClear, setConfirmClear] = useState(false);

  const refresh = useCallback(() => {
    loadHistory().then(setEntries);
    loadGoal().then(setGoal);
  }, []);
  useFocusEffect(refresh);

  const groups = useMemo(() => groupByDay(entries), [entries]);
  const week = useMemo(() => recentDays(entries), [entries]);
  const avg = useMemo(() => {
    const active = week.filter((d) => d.total > 0);
    return active.length ? Math.round(active.reduce((s, d) => s + d.total, 0) / active.length) : 0;
  }, [week]);

  return (
    <Screen maxWidth={wide ? 820 : 640}>
      <Head>
        <title>History – Calories Tracker</title>
        <meta name="robots" content="noindex" />
      </Head>
      <Text accessibilityRole="header" style={[wide ? type.display : type.h1, styles.title]}>
        History
      </Text>
      <Text style={[type.small, styles.note]}>Saved only on this device.</Text>

      <Card style={styles.chart}>
        <View style={styles.chartHead}>
          <Text style={type.label}>Last 7 days</Text>
          {avg > 0 ? <Text style={type.small}>Average {avg} kcal on days with meals</Text> : null}
        </View>
        <WeekChart days={week} goal={goal} />
      </Card>

      {groups.length === 0 ? (
        <Card>
          <Text style={type.h2}>No meals saved yet</Text>
          <Text style={[type.body, styles.empty]}>Scan a meal and choose “Save to today”. It will show up here with a daily total.</Text>
        </Card>
      ) : null}

      {groups.map((g) => (
        <View key={g.day} style={styles.group}>
          <View style={styles.groupHead}>
            <Text style={type.h2}>{dayLabel(g.day)}</Text>
            <Text style={[type.h2, g.total > goal && styles.over]}>{g.total} kcal</Text>
          </View>
          <Card style={styles.entries}>
            {g.entries.map((e, i) => (
              <View key={e.id} style={[styles.entry, i > 0 && styles.entryBorder]}>
                <View style={styles.entryText}>
                  <Text style={styles.entryName}>{e.items.map((x) => x.name).join(', ')}</Text>
                  <Text style={type.small}>
                    {e.mealType ? `${MEAL_LABEL[e.mealType]} · ` : ''}
                    {time(e.createdAt)} · {e.totalCalories} kcal
                  </Text>
                </View>
                <Button label="Delete" variant="secondary" small onPress={() => removeEntry(e.id).then(refresh)} />
              </View>
            ))}
          </Card>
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
  chart: { marginBottom: space.lg },
  chartHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.md, flexWrap: 'wrap', gap: space.xs },
  empty: { color: colors.muted, marginTop: space.xs },
  group: { marginBottom: space.lg },
  groupHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.sm, paddingHorizontal: 2 },
  over: { color: colors.warn },
  entries: { paddingVertical: space.xs, paddingHorizontal: space.md },
  entry: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 12 },
  entryBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  entryText: { flex: 1 },
  entryName: { ...type.body, fontWeight: '600' },
  clear: { marginTop: space.sm },
  row: { flexDirection: 'row', gap: space.sm },
});
