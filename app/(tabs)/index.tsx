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
import ThaliHero from '@/components/ThaliHero';
import TodayCard from '@/components/TodayCard';
import { MEAL_COLOR, colors, radius, space, type } from '@/constants/theme';
import { addEntry, dayKey, loadHistory } from '@/lib/history';
import { MEAL_LABEL, caloriesByMeal, totalsForDay } from '@/lib/nutrition';
import type { AnalysisResult, FoodItem, HistoryEntry, MealType } from '@/lib/schema';
import { DEFAULT_GOAL, loadGoal, saveGoal } from '@/lib/settings';
import { analyzeImage } from '@/services/analyze';
import { prepareImage } from '@/services/image';

type Phase = 'idle' | 'loading' | 'done' | 'error';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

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
  const todayEntries = entries.filter((e) => dayKey(e.createdAt) === todayKey);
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
            <Text style={styles.dropTitle}>Snap your thali</Text>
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
    </View>
  );

  const diary = (
    <Card>
      <Text style={type.label}>Today's diary</Text>
      {todayEntries.length === 0 ? (
        <Text style={[type.small, styles.diaryEmpty]}>Nothing logged yet. Your first meal of the day lands here.</Text>
      ) : (
        todayEntries.map((e, i) => (
          <View key={e.id} style={[styles.recent, i > 0 && styles.recentBorder]}>
            <View style={[styles.mealDot, { backgroundColor: MEAL_COLOR[e.mealType ?? 'other'] }]} />
            <View style={styles.recentText}>
              <Text style={styles.recentName} numberOfLines={1}>
                {e.items.map((x) => x.name).join(', ')}
              </Text>
              <Text style={type.small}>
                {(e.mealType ? MEAL_LABEL[e.mealType] : 'Meal') + ' · ' + new Date(e.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </Text>
            </View>
            <Text style={styles.recentKcal}>{e.totalCalories} kcal</Text>
          </View>
        ))
      )}
    </Card>
  );

  const hero = wide ? (
    <View style={styles.hero}>
      <View style={styles.heroText}>
        <View style={styles.pill}>
          <View style={styles.pillDot} />
          <Text style={styles.pillText}>Made for Indian plates</Text>
        </View>
        <Text accessibilityRole="header" style={[type.hero, styles.heroTitle]}>
          Know what’s on your <Text style={styles.mark}>thali.</Text>
        </Text>
        <Text style={[type.body, styles.heroLead]}>
          Snap one photo. Get calories and macros for every dal, sabzi and roti, then fix the portion in a tap. Free, no account, and your photos aren’t stored.
        </Text>
        <View style={styles.heroCta}>
          <Button label="Scan a meal" onPress={() => run('library')} disabled={busy} />
        </View>
      </View>
      <View style={styles.heroArt}>
        <ThaliHero />
      </View>
    </View>
  ) : (
    <>
      <Text style={[type.label, styles.eyebrow]}>{greeting()}</Text>
      <Text accessibilityRole="header" style={[type.display, styles.title]}>
        Aaj kay <Text style={styles.titleItalic}>khalla?</Text>
      </Text>
      <Text style={[type.body, styles.lead]}>Snap your plate, fix the portion, and the day fills up on its own.</Text>
    </>
  );

  return (
    <Screen>
      <Head>
        <title>Calories Tracker – estimate calories from a food photo</title>
        <meta name="description" content="Take or upload a photo of your meal and get an estimate of calories and macros for each food item. Free, no account, photos are not stored." />
      </Head>

      {hero}

      {wide ? (
        <View style={styles.cols}>
          <View style={styles.main}>{scanColumn}</View>
          <View style={styles.side}>
              {sideColumn}
              {diary}
            </View>
        </View>
      ) : (
        <View style={styles.stack}>
          {sideColumn}
          {scanColumn}
          {diary}
        </View>
      )}

      <Text style={[type.small, styles.disclaimer]}>Estimates are approximate and not medical or dietary advice.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.xxl, marginBottom: space.xxl, paddingTop: space.md },
  heroText: { flex: 1.15 },
  heroArt: { flex: 1, paddingHorizontal: space.lg },
  heroTitle: { marginTop: space.md, marginBottom: space.md },
  heroLead: { fontSize: 18, lineHeight: 28, color: colors.muted, maxWidth: 520 },
  heroCta: { marginTop: space.lg, width: 220 },
  mark: { backgroundColor: colors.turmeric, color: colors.ink },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  pillDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  pillText: { fontSize: 13, fontWeight: '700', color: colors.text },
  eyebrow: { marginBottom: space.xs },
  mealDot: { width: 10, height: 10, borderRadius: 5 },
  diaryEmpty: { marginTop: space.sm },
  title: { marginBottom: space.sm },
  titleItalic: { color: colors.accent },
  lead: { color: colors.muted, marginBottom: space.lg },
  cols: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  main: { flex: 3 },
  side: { flex: 2, gap: space.md },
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
