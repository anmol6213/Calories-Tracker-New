import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from 'expo-router';
import Head from 'expo-router/head';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import EmptyPlate from '@/components/EmptyPlate';
import { ResultSkeleton } from '@/components/Motion';
import Marquee from '@/components/Marquee';
import HowItWorks from '@/components/HowItWorks';
import LoadingNote from '@/components/LoadingNote';
import QuickAdd from '@/components/QuickAdd';
import { Reveal, ScrollReveal } from '@/components/Anim';
import ResultCard from '@/components/ResultCard';
import ResultPill from '@/components/ResultPill';
import Screen, { useIsWide } from '@/components/Screen';
import FoodCollage from '@/components/FoodCollage';
import TodayCard from '@/components/TodayCard';
import { MEAL_COLOR, colors, radius, space, type } from '@/constants/theme';
import { addEntry, dayKey, loadHistory } from '@/lib/history';
import { deviceLanguage } from '@/lib/locale';
import { MEAL_LABEL, caloriesByMeal, mealTypeForHour, totalsForDay } from '@/lib/nutrition';
import type { AnalysisResult, FoodItem, HistoryEntry, MealType } from '@/lib/schema';
import { DEFAULT_GOAL, loadGoal, saveGoal } from '@/lib/settings';
import { analyzeImage } from '@/services/analyze';
import { prepareImage } from '@/services/image';

type Phase = 'idle' | 'loading' | 'done' | 'error';

function friendly(e: unknown): string {
  const m = e instanceof Error ? e.message : '';
  if (/failed to fetch|network|load failed/i.test(m)) return 'Can’t reach the server. Check your connection and try again.';
  if (/\(429\)|too many|rate/i.test(m)) return 'You’re scanning fast! Give it a minute, then try again.';
  if (/\(5\d\d\)/.test(m)) return 'The scanner is having a moment. Please try again shortly.';
  return m || 'Something went wrong. Please try again.';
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
  const scanRef = useRef<View>(null);
  const resultRef = useRef<View>(null);
  const [resultInView, setResultInView] = useState(true);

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

  // Bring the scan area, and then the result, into view so nobody has to hunt for it.
  const scrollTo = useCallback((ref: React.RefObject<View>) => {
    if (Platform.OS !== 'web') return;
    setTimeout(() => (ref.current as unknown as HTMLElement | null)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }), 80);
  }, []);
  useEffect(() => {
    if (phase === 'loading' || phase === 'error') scrollTo(scanRef);
    if (phase === 'done') scrollTo(resultRef.current ? resultRef : scanRef);
  }, [phase, scrollTo]);
  useEffect(() => {
    if (Platform.OS !== 'web' || phase !== 'done') return;
    const el = resultRef.current as unknown as Element | null;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setResultInView(!!e?.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [phase, resultVersion]);

  const analyze = async (base64: string, hint?: string) => {
    setError(null);
    setSaved(false);
    setPhase('loading');
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError('You’re offline. Reconnect and try again, or add the meal by hand in Quick add.');
      setPhase('error');
      return;
    }
    try {
      setResult(await analyzeImage(base64, fetch, undefined, hint, deviceLanguage()));
      setResultVersion((v) => v + 1);
      setPhase('done');
    } catch (e) {
      setError(friendly(e));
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
      if (asset.mimeType && !asset.mimeType.startsWith('image/')) {
        setError('Please choose a photo (JPG, PNG or WebP).');
        setPhase('error');
        return;
      }
      setPreview(asset.uri);
      setResult(null);
      setError(null);
      setSaved(false);
      setPhase('loading');

      lastImage.current = await prepareImage(asset.uri, asset.width);
      await analyze(lastImage.current);
    } catch (e) {
      setError(friendly(e));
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
    <View ref={scanRef} style={styles.stack}>
      <Card>
        {preview ? (
          <Image source={{ uri: preview }} style={styles.preview} accessibilityLabel="Selected meal photo" />
        ) : (
          <View style={styles.drop}>
            <EmptyPlate />
            <Text style={styles.dropTitle}>Snap your plate</Text>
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
          <LoadingNote />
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
          <View ref={resultRef}>
            <ResultCard key={resultVersion} result={result} saved={saved} onSave={save} onReset={reset} onRefine={refine} goal={goal} />
          </View>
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

  const relog = async (e: HistoryEntry) => {
    await addEntry(e.items, e.totalCalories, new Date(), e.mealType);
    refresh();
  };
  const addManual = async (name: string, kcal: number) => {
    await addEntry([{ name, calories: kcal }], kcal, new Date(), mealTypeForHour(new Date().getHours()));
    refresh();
  };
  const quick = <QuickAdd entries={entries} onAdd={addManual} onRelog={relog} />;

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

  const hero = (
    <View style={[styles.hero, !wide && styles.heroSm]}>
      <View style={[styles.heroText, !wide && styles.heroColSm]}>
        <Reveal>
        <View style={styles.pill}>
          <View style={styles.pillDot} />
          <Text style={styles.pillText}>AI photo calorie counter</Text>
        </View>
        </Reveal>
        <Reveal delay={110}>
        <Text accessibilityRole="header" style={[type.hero, styles.heroTitle, !wide && styles.heroTitleSm]}>
          Know what’s on your <Text style={styles.mark}>plate.</Text>
        </Text>
        </Reveal>
        <Reveal delay={220}>
        <Text style={[type.body, styles.heroLead, !wide && styles.heroLeadSm]}>
          Snap a photo of any meal. Get calories and macros for every item on the plate, then fix the portion in a tap. Free, no account, and your photos aren’t stored.
        </Text>
        </Reveal>
        <Reveal delay={330}>
        <View style={[styles.heroCta, !wide && styles.heroCtaSm]}>
          <Button label="Scan a meal" onPress={() => run('library')} disabled={busy} />
        </View>
        </Reveal>
      </View>
      <Reveal delay={260} style={[styles.heroArt, !wide && styles.heroColSm]}>
        <FoodCollage />
      </Reveal>
    </View>
  );

  return (
    <Screen>
      <Head>
        <title>Calories Tracker – estimate calories from a food photo</title>
        <meta name="description" content="Take or upload a photo of your meal and get an estimate of calories and macros for each food item. Free, no account, photos are not stored." />
      </Head>

      {hero}
      <Marquee />

      {wide ? (
        <View style={styles.cols}>
          <View style={styles.main}><ScrollReveal>{scanColumn}</ScrollReveal></View>
          <View style={styles.side}>
              <ScrollReveal delay={80}>{sideColumn}</ScrollReveal>
              <ScrollReveal delay={140}>{diary}</ScrollReveal>
          <ScrollReveal delay={200}>{quick}</ScrollReveal>
            </View>
        </View>
      ) : (
        <View style={styles.stack}>
          <ScrollReveal>{scanColumn}</ScrollReveal>
          <ScrollReveal delay={80}>{sideColumn}</ScrollReveal>
          <ScrollReveal delay={140}>{diary}</ScrollReveal>
          <ScrollReveal delay={200}>{quick}</ScrollReveal>
        </View>
      )}

      {Platform.OS === 'web' && phase === 'done' && result?.isFood && !resultInView ? (
        <ResultPill
          title={result.items[0]?.name ?? 'Your meal'}
          kcal={result.items.reduce((s, i) => s + i.calories, 0)}
          bottom={wide ? 28 : 88}
          onPress={() => scrollTo(resultRef)}
        />
      ) : null}

      <HowItWorks />

      <Text style={[type.small, styles.disclaimer]}>Estimates are approximate and not medical or dietary advice.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.xxl, marginBottom: space.lg, padding: 56, backgroundColor: '#FFEBD3', borderRadius: 44 },
  heroText: { flex: 1.15 },
  heroArt: { flex: 1, paddingHorizontal: space.lg },
  heroTitle: { marginTop: space.md, marginBottom: space.md, color: colors.text },
  heroLead: { fontSize: 18, lineHeight: 28, color: colors.muted, maxWidth: 520 },
  heroCta: { marginTop: space.xl, width: 250 },
  heroSm: { flexDirection: 'column', alignItems: 'stretch', padding: 24, gap: space.lg, borderRadius: 32 },
  heroColSm: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', width: '100%', paddingHorizontal: 0 },
  heroTitleSm: { fontSize: 44, lineHeight: 50 },
  heroLeadSm: { fontSize: 16, lineHeight: 24 },
  heroCtaSm: { width: '100%' },
  mark: { color: '#E8590C' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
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
