import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import MacroBar from '@/components/MacroBar';
import { FadeIn } from '@/components/Motion';
import Plate from '@/components/Plate';
import ResultsTable from '@/components/ResultsTable';
import Segmented from '@/components/Segmented';
import { colors, fonts, radius, space, type } from '@/constants/theme';
import { MEAL_LABEL, mealTypeForHour, scaleItems, totalsOf } from '@/lib/nutrition';
import { MEAL_TYPES, type AnalysisResult, type FoodItem, type MealType } from '@/lib/schema';

const PORTION_OPTIONS = [
  { value: 0.5, label: '½×' },
  { value: 0.75, label: '¾×' },
  { value: 1, label: '1×' },
  { value: 1.5, label: '1.5×' },
  { value: 2, label: '2×' },
] as const;

const MEAL_OPTIONS = MEAL_TYPES.map((m) => ({ value: m, label: MEAL_LABEL[m] }));

type Props = {
  result: AnalysisResult;
  saved: boolean;
  onSave: (items: FoodItem[], total: number, meal: MealType) => void;
  onReset: () => void;
  onRefine?: (hint: string) => void;
};

export default function ResultCard({ result, saved, onSave, onReset, onRefine }: Props) {
  const [portion, setPortion] = useState<number>(1);
  const [meal, setMeal] = useState<MealType>(() => mealTypeForHour(new Date().getHours()));
  const [fixing, setFixing] = useState(false);
  const [hint, setHint] = useState('');

  const items = useMemo(() => scaleItems(result.items, portion), [result.items, portion]);
  const totals = useMemo(() => totalsOf(items), [items]);

  return (
    <FadeIn>
      <Card>
        <Text style={type.label}>Your plate</Text>
        <Plate items={items} />
        <View style={styles.totalRow}>
          <Text style={styles.total}>{totals.calories}</Text>
          <Text style={styles.totalUnit}>kcal</Text>
        </View>

        <ResultsTable items={items} totalCalories={totals.calories} notes={result.notes} />
        <View style={styles.block}>
          <MacroBar macros={totals} />
        </View>

        {onRefine ? (
          <View style={styles.block}>
            <Pressable accessibilityRole="button" onPress={() => setFixing((v) => !v)}>
              <Text style={styles.link}>{fixing ? 'Hide' : 'Not right? Tell me what it is'}</Text>
            </Pressable>
            {fixing ? (
              <View style={styles.fix}>
                <TextInput
                  value={hint}
                  onChangeText={setHint}
                  maxLength={120}
                  placeholder="e.g. sponge gourd and tomato bhaji"
                  placeholderTextColor={colors.faint}
                  accessibilityLabel="What is this dish?"
                  style={styles.input}
                />
                <Button label="Re-analyze" small disabled={!hint.trim()} onPress={() => onRefine(hint.trim())} />
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={styles.block}>
          <Text style={[type.small, styles.fieldLabel]}>Portion size (adjust if the estimate looks off)</Text>
          <Segmented label="Portion size" options={PORTION_OPTIONS} value={portion} onChange={setPortion} />
        </View>
        <View style={styles.block}>
          <Text style={[type.small, styles.fieldLabel]}>Meal</Text>
          <Segmented label="Meal type" options={MEAL_OPTIONS} value={meal} onChange={setMeal} />
        </View>

        <View style={styles.actions}>
          <Button label={saved ? 'Saved to today' : 'Save to today'} onPress={() => onSave(items, totals.calories, meal)} disabled={saved} flex />
          <Button label="New photo" variant="secondary" onPress={onReset} flex />
        </View>
      </Card>
    </FadeIn>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: space.md },
  fieldLabel: { marginBottom: space.xs + 2 },
  actions: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  totalRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6, marginBottom: space.md },
  total: { fontFamily: fonts.display, fontWeight: '400', fontSize: 52, lineHeight: 56, color: colors.text, letterSpacing: -1.5 },
  totalUnit: { fontSize: 15, fontWeight: '700', color: colors.muted },
  link: { fontSize: 14, fontWeight: '600', color: colors.accent, textDecorationLine: 'underline' },
  fix: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm },
  input: { flex: 1, minHeight: 38, borderWidth: 1, borderColor: colors.border, borderRadius: radius.control, paddingHorizontal: 12, fontSize: 15, color: colors.text, backgroundColor: colors.surface },
});
