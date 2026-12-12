import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from 'expo-router';
import Head from 'expo-router/head';
import React, { useCallback, useMemo, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import { ResultSkeleton } from '@/components/Motion';
import ResultCard from '@/components/ResultCard';
import Screen, { useIsWide } from '@/components/Screen';
import TodayCard from '@/components/TodayCard';
import { colors, radius, space, type } from '@/constants/theme';
import { useMounted } from '@/hooks/useMounted';
import { addEntry, dayKey, loadHistory } from '@/lib/history';
import { MEAL_LABEL, totalsForDay } from '@/lib/nutrition';
import type { AnalysisResult, FoodItem, HistoryEntry, MealType } from '@/lib/schema';
import { DEFAULT_GOAL, loadGoal, saveGoal } from '@/lib/settings';
import { analyzeImage } from '@/services/analyze';
import { prepareImage } from '@/services/image';

type Phase = 'idle' | 'loading' | 'done' | 'error';

export default function ScanScreen() {
  const wide = useIsWide();
  const mounted = useMounted();
  const [phase, setPhase] = useState<Phase>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [goal, setGoal] = useState(DEFAULT_GOAL);

  const refresh = useCallback(() => {
    loadHistory().then(setEntries);
    loadGoal().then(setGoal);
  }, []);
  useFocusEffect(refresh);

  const today = useMemo(() => totalsForDay(entries, dayKey(new Date().toISOString())), [entries]);
  const recent = entries.slice(0, 3);
  const busy = phase === 'loading';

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

      const base64 = await prepareImage(asset.uri, asset.width);
      setResult(await analyzeImage(base64));
      setPhase('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      setPhase('error');
    }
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
  };

  const changeGoal = async (n: number) => setGoal(await saveGoal(n));

  const scanColumn = (
    <View style={styles.stack}>
      <Card>
        {preview ? (
          <Image source={{ uri: preview }} style={styles.preview} accessibilityLabel="Selected meal photo" />
        ) : (
          <View style={styles.drop}>
            <View style={styles.dropIcon}>
              {mounted ? <Ionicons name="restaurant-outline" size={26} color={colors.accent} /> : null}
            </View>
            <Text style={type.h2}>Add a meal photo</Text>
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
            <Button label="Try again" variant="secondary" small onPress={() => run('library')} />
          </View>
        </View>
      ) : null}

      {phase === 'done' && result ? (
        result.isFood ? (
          <ResultCard result={result} saved={saved} onSave={save} onReset={reset} />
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
      <TodayCard totals={today} goal={goal} onGoalChange={changeGoal} compact={!wide} />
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
              <Text style={type.body}>{e.totalCalories} kcal</Text>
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
        Estimate calories from a photo
      </Text>
      <Text style={[type.body, styles.lead]}>Snap your meal, adjust the portion, and keep a running total for the day.</Text>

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
  lead: { color: colors.muted, marginBottom: space.lg },
  cols: { flexDirection: 'row', gap: space.lg, alignItems: 'flex-start' },
  main: { flex: 3 },
  side: { flex: 2 },
  stack: { gap: space.md },
  drop: { alignItems: 'center', gap: space.sm, paddingVertical: space.xl, paddingHorizontal: space.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.border, borderRadius: radius.card - 4, backgroundColor: colors.surface },
  dropIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  center: { textAlign: 'center', maxWidth: 320 },
  preview: { width: '100%', height: 260, borderRadius: radius.card - 4, backgroundColor: colors.surface },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  error: { padding: space.md, borderRadius: radius.card - 4, backgroundColor: colors.dangerBg },
  errorText: { ...type.body, color: colors.danger },
  retry: { marginTop: space.sm, alignItems: 'flex-start' },
  recent: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 12 },
  recentBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  recentText: { flex: 1 },
  recentName: { ...type.body, fontWeight: '600' },
  disclaimer: { marginTop: space.xl },
});
