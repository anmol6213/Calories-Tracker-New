import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from 'expo-router';
import Head from 'expo-router/head';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import EmptyPlate from '@/components/EmptyPlate';
import { ResultSkeleton } from '@/components/Motion';
import ResultCard from '@/components/ResultCard';
import Screen, { useIsWide } from '@/components/Screen';
import TodayCard from '@/components/TodayCard';
import { colors, radius, space, type } from '@/constants/theme';
import { addEntry, dayKey, loadHistory } from '@/lib/history';
import { MEAL_LABEL, caloriesByMeal, totalsForDay } from '@/lib/nutrition';
import type { AnalysisResult, FoodItem, HistoryEntry, MealType } from '@/lib/schema';
import { DEFAULT_GOAL, loadGoal, saveGoal } from '@/lib/settings';
import { analyzeImage } from '@/services/analyze';
import { prepareImage } from '@/services/image';

type Phase = 'idle' | 'loading' | 'done' | 'error';

export default function ScanScreen() {
  const wide = useIsWide();
  const [phase, setPhase] = useState<Phase>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [resultVersion, setResultVersion] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [goal, setGoal] = useState(DEFAULT_GOAL);
  const lastImage = useRef<string | null>(null);

  const refresh = useCallback(() => {
    loadHistory().then(setEntries);
    loadGoal().then(setGoal);
  }, []);
  useFocusEffect(refresh);

  const todayKey = dayKey(new Date().toISOString());
  const today = useMemo(() => totalsForDay(entries, todayKey), [entries, todayKey]);
  const meals = useMemo(() => caloriesByMeal(entries, todayKey), [entries, todayKey]);
  const recent = entries.slice(0, 3);
  const busy = phase === 'loading';

  const analyze = async (base64: string, hint?: string) => {
    setError(null);
    setSaved(false);
    setPhase('loading');
    try {
      setResult(await analyzeImage(base64, fetch, undefined, hint));
      setResultVersion((v) => v + 1);
      setPhase('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('error');
    }
  };

  const run = async (source: 'camera' | 'library') => {
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          setError('Camera permission is needed to take a photo.');
          setPhase('error');
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
      const picked = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (picked.canceled || !picked.assets?.[0]) return;

      const asset = picked.assets[0];
      setPreview(asset.uri);
      setResult(null);
      setError(null);
      setSaved(false);
      setPhase('loading');

      lastImage.current = await prepareImage(asset.uri, asset.width);
      await analyze(lastImage.current);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('error');
    }
  };

  const refine = (hint: string) => {
    if (lastImage.current) analyze(lastImage.current, hint);
  };

  const save = async (items: FoodItem[], total: number, meal: MealType) => {
    if (saved) return;
    await addEntry(items, total, new Date(), meal);
    setSaved(true);
    refresh();
  };

  const reset = () => {
    setPhase('idle');
    setPreview(null);
    setResult(null);
    setError(null);
    setSaved(false);
    lastImage.current = null;
  };

  const changeGoal = async (n: number) => setGoal(await saveGoal(n));

  const scanColumn = (
    <View style={styles.stack}>
      <Card>
        {preview ? (
          <Image source={{ uri: preview }} style={styles.preview} accessibilityLabel="Selected meal photo" />
        ) : (
          <View style={styles.drop}>
            <EmptyPlate />
            <Text style={styles.dropTitle}>Add a photo of your meal</Text>
            <Text style={[type.small, styles.center]}>A clear, well-lit shot from above works best. JPG, PNG or WebP.</Text>
          </View>
        )}
        <View style={styles.actions}>
          {Platform.OS !== 'web' ? <Button label="Take photo" onPress={() => run('camera')} disabled={busy} flex /> : null}
          <Button
            label={Platform.OS === 'web' ? (preview ? 'Choose another photo' : 'Choose a photo') : 'Choose from library'}
            variant={Platform.OS === 'web' ? 'primary' : 'secondary'}
            onPress={() => run('library')}
            disabled={busy}
            flex
          />
        </View>
      </Card>

      {busy ? (
        <Card>
          <ResultSkeleton />
        </Card>
      ) : null}

      {phase === 'error' && error ? (
        <View style={styles.error} accessibilityRole="alert">
          <Text style={styles.errorText}>{error}</Text>
          <View style={styles.retry}>
            <Button label="Try again" variant="secondary" small onPress={() => (lastImage.current ? analyze(lastImage.current) : run('library'))} />
          </View>
        </View>
      ) : null}

      {phase === 'done' && result ? (
        result.isFood ? (
          <ResultCard key={resultVersion} result={result} saved={saved} onSave={save} onReset={reset} onRefine={refine} />
        ) : (
          <View style={styles.error}>
            <Text style={styles.errorText}>No food was detected in this photo. Try a closer, well-lit shot.</Text>
          </View>
        )
      ) : null}
    </View>
  );

  const sideColumn = (
    <View style={styles.stack}>
      <TodayCard totals={today} meals={meals} goal={goal} onGoalChange={changeGoal} compact={!wide} />
      {wide && recent.length > 0 ? (
        <Card>
          <Text style={type.label}>Recent meals</Text>
          {recent.map((e, i) => (
            <View key={e.id} style={[styles.recent, i > 0 && styles.recentBorder]}>
              <View style={styles.recentText}>
                <Text style={styles.recentName} numberOfLines={1}>
                  {e.items.map((x) => x.name).join(', ')}
                </Text>
                <Text style={type.small}>{e.mealType ? MEAL_LABEL[e.mealType] : 'Meal'}</Text>
              </View>
              <Text style={styles.recentKcal}>{e.totalCalories} kcal</Text>
            </View>
          ))}
        </Card>
      ) : null}
    </View>
  );

  return (
    <Screen>
      <Head>
        <title>Calories Tracker – estimate calories from a food photo</title>
        <meta name="description" content="Take or upload a photo of your meal and get an estimate of calories and macros for each food item. Free, no account, photos are not stored." />
      </Head>

      <Text accessibilityRole="header" style={[wide ? type.display : type.h1, styles.title]}>
        Estimate calories from a <Text style={styles.titleItalic}>photo</Text>
      </Text>
      <Text style={[type.body, styles.lead]}>Snap your meal, fix the portion, and watch the day fill up.</Text>

      {wide ? (
        <View style={styles.cols}>
          <View style={styles.main}>{scanColumn}</View>
          <View style={styles.side}>{sideColumn}</View>
        </View>
      ) : (
        <View style={styles.stack}>
          {sideColumn}
          {scanColumn}
        </View>
      )}

      <Text style={[type.small, styles.disclaimer]}>Estimates are approximate and not medical or dietary advice.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: space.sm },
  titleItalic: { ...type.italic, color: colors.accent },
  lead: { color: colors.muted, marginBottom: space.lg },
  cols: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  main: { flex: 3 },
  side: { flex: 2 },
  stack: { gap: space.md },
  drop: { alignItems: 'center', gap: space.sm, paddingVertical: space.xl, paddingHorizontal: space.md, borderRadius: radius.card - 6, backgroundColor: colors.surface },
  dropTitle: { ...type.h2, marginTop: space.sm },
  center: { textAlign: 'center', maxWidth: 320 },
  preview: { width: '100%', height: 260, borderRadius: radius.card - 6, backgroundColor: colors.surface },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  error: { padding: space.md, borderRadius: radius.card - 6, backgroundColor: colors.dangerBg },
  errorText: { ...type.body, color: colors.danger },
  retry: { marginTop: space.sm, alignItems: 'flex-start' },
  recent: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 12 },
  recentBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  recentText: { flex: 1 },
  recentName: { ...type.body, fontWeight: '600' },
  recentKcal: { ...type.body, fontWeight: '700' },
  disclaimer: { marginTop: space.xl },
});
