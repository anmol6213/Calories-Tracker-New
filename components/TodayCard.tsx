import { CountText } from '@/components/Anim';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import DayDonut from '@/components/DayDonut';
import MacroBar from '@/components/MacroBar';
import MealLegend from '@/components/MealLegend';
import { colors, fonts, radius, space, type } from '@/constants/theme';
import { hasMacros, type MealBreakdown, type Totals } from '@/lib/nutrition';
import { MAX_GOAL, MIN_GOAL } from '@/lib/settings';

type Props = { totals: Totals; meals: MealBreakdown; goal: number; onGoalChange: (n: number) => void; compact?: boolean };

export default function TodayCard({ totals, meals, goal, onGoalChange, compact }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(goal));

  const left = goal - totals.calories;
  const parsed = Number(draft);
  const valid = Number.isFinite(parsed) && parsed >= MIN_GOAL && parsed <= MAX_GOAL;

  return (
    <Card>
      <Text style={styles.label}>Today</Text>
      <View style={[styles.top, !compact && styles.topStacked]}>
        <DayDonut meals={meals} total={totals.calories} goal={goal} size={compact ? 120 : 176} />
        <View style={[styles.summary, !compact && styles.summaryCentered]}>
          <CountText style={styles.left} value={left >= 0 ? left : -left} />
          <Text style={styles.leftUnit}>{left >= 0 ? 'kcal left today' : 'kcal over today'}</Text>
          {!editing ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit daily goal"
              onPress={() => {
                setDraft(String(goal));
                setEditing(true);
              }}>
              <Text style={styles.link}>Goal {goal} kcal · Edit</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {editing ? (
        <View style={styles.edit}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            keyboardType="number-pad"
            inputMode="numeric"
            accessibilityLabel="Daily calorie goal"
            style={[styles.input, !valid && styles.inputBad]}
            maxLength={4}
            placeholderTextColor={colors.faint}
          />
          <Button
            label="Save"
            small
            disabled={!valid}
            onPress={() => {
              onGoalChange(parsed);
              setEditing(false);
            }}
          />
          <Button label="Cancel" variant="secondary" small onPress={() => setEditing(false)} />
        </View>
      ) : null}
      {editing && !valid ? <Text style={[type.small, styles.err]}>Enter a goal between {MIN_GOAL} and {MAX_GOAL}.</Text> : null}

      <View style={styles.legend}>
        <MealLegend meals={meals} />
      </View>
      {hasMacros(totals) ? (
        <View style={styles.macros}>
          <MacroBar macros={totals} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  label: { ...type.label, color: colors.accentDark },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.md },
  topStacked: { flexDirection: 'column', alignItems: 'center', gap: space.md },
  summary: { flex: 1, alignItems: 'flex-start' },
  summaryCentered: { alignItems: 'center', flex: 0 },
  left: { fontFamily: fonts.display, fontWeight: '800', fontSize: 38, lineHeight: 42, color: colors.text, letterSpacing: -1 },
  leftUnit: { fontSize: 13, color: colors.muted, marginBottom: space.sm },
  link: { fontSize: 13, fontWeight: '600', color: colors.accentDark, textDecorationLine: 'underline' },
  edit: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md },
  input: { flex: 1, minHeight: 38, borderWidth: 1, borderColor: colors.border, borderRadius: radius.control, paddingHorizontal: 12, fontSize: 15, color: colors.text, backgroundColor: colors.bg },
  inputBad: { borderColor: colors.danger },
  err: { color: colors.danger, marginTop: space.xs },
  legend: { marginTop: space.lg },
  macros: { marginTop: space.md },
});
