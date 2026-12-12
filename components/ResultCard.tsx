import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import MacroBar from '@/components/MacroBar';
import { FadeIn } from '@/components/Motion';
import ResultsTable from '@/components/ResultsTable';
import Segmented from '@/components/Segmented';
import { space, type } from '@/constants/theme';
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
};

export default function ResultCard({ result, saved, onSave, onReset }: Props) {
  const [portion, setPortion] = useState<number>(1);
  const [meal, setMeal] = useState<MealType>(() => mealTypeForHour(new Date().getHours()));

  const items = useMemo(() => scaleItems(result.items, portion), [result.items, portion]);
  const totals = useMemo(() => totalsOf(items), [items]);

  return (
    <FadeIn>
      <Card>
        <Text style={type.label}>Estimate</Text>
        <ResultsTable items={items} totalCalories={totals.calories} notes={result.notes} />
        <View style={styles.block}>
          <MacroBar macros={totals} />
        </View>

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
});
