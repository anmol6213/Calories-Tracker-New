import { useFocusEffect } from 'expo-router';
import Head from 'expo-router/head';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';
import Button from '@/components/Button';
import ResultsTable from '@/components/ResultsTable';
import Screen from '@/components/Screen';
import { colors, radius, space, type } from '@/constants/theme';
import { addEntry, loadHistory, todayTotal } from '@/lib/history';
import type { AnalysisResult } from '@/lib/schema';
import { analyzeImage } from '@/services/analyze';
import { prepareImage } from '@/services/image';

type Phase = 'idle' | 'loading' | 'done' | 'error';

export default function ScanScreen() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [today, setToday] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadHistory().then((h) => setToday(todayTotal(h)));
    }, []),
  );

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

  const save = async () => {
    if (!result?.isFood || saved) return;
    await addEntry(result.items, result.totalCalories);
    setSaved(true);
    setToday((t) => t + result.totalCalories);
  };

  const reset = () => {
    setPhase('idle');
    setPreview(null);
    setResult(null);
    setError(null);
    setSaved(false);
  };

  const busy = phase === 'loading';

  return (
    <Screen>
      <Head>
        <title>Calories Tracker – estimate calories from a food photo</title>
        <meta name="description" content="Take or upload a photo of your meal and get an estimate of calories for each food item. Free, no account, photos are not stored." />
      </Head>

      <Text style={type.label}>TODAY</Text>
      <Text style={styles.today}>{today} kcal</Text>

      <Text accessibilityRole="header" style={[type.h1, styles.title]}>
        Estimate calories from a photo
      </Text>
      <Text style={[type.body, styles.lead]}>Photograph your meal and get an approximate calorie count for each item.</Text>

      {preview ? <Image source={{ uri: preview }} style={styles.preview} accessibilityLabel="Selected meal photo" /> : null}

      <View style={styles.actions}>
        {Platform.OS !== 'web' ? <Button label="Take photo" onPress={() => run('camera')} disabled={busy} flex /> : null}
        <Button label={Platform.OS === 'web' ? 'Choose a photo' : 'Choose from library'} variant={Platform.OS === 'web' ? 'primary' : 'secondary'} onPress={() => run('library')} disabled={busy} flex />
      </View>

      {busy ? (
        <Text style={[type.small, styles.status]} accessibilityLiveRegion="polite">
          Analysing photo…
        </Text>
      ) : null}

      {phase === 'error' && error ? (
        <View style={styles.error} accessibilityRole="alert">
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {phase === 'done' && result ? (
        <View style={styles.section}>
          {result.isFood ? (
            <>
              <ResultsTable items={result.items} totalCalories={result.totalCalories} notes={result.notes} />
              <View style={styles.actions}>
                <Button label={saved ? 'Saved' : 'Save to today'} onPress={save} disabled={saved} flex />
                <Button label="New photo" variant="secondary" onPress={reset} flex />
              </View>
            </>
          ) : (
            <View style={styles.error}>
              <Text style={styles.errorText}>No food was detected in this photo. Try a closer, well-lit shot.</Text>
            </View>
          )}
        </View>
      ) : null}

      <Text style={[type.small, styles.disclaimer]}>Estimates are approximate and not medical or dietary advice.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  today: { fontSize: 22, fontWeight: '700', color: colors.text, marginTop: 2, marginBottom: space.lg },
  title: { marginBottom: space.sm },
  lead: { color: colors.muted, marginBottom: space.lg },
  preview: { width: '100%', height: 240, borderRadius: radius, backgroundColor: colors.surface, marginBottom: space.md },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  status: { marginTop: space.md },
  section: { marginTop: space.lg },
  error: { marginTop: space.md, padding: space.md, borderRadius: radius, backgroundColor: colors.dangerBg },
  errorText: { ...type.body, color: colors.danger },
  disclaimer: { marginTop: space.xl },
});
