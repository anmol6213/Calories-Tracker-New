import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Button from '@/components/Button';
import Card from '@/components/Card';
import MacroBar from '@/components/MacroBar';
import ProgressRing from '@/components/ProgressRing';
import { colors, radius, space, type } from '@/constants/theme';
import { hasMacros, type Totals } from '@/lib/nutrition';
import { MAX_GOAL, MIN_GOAL } from '@/lib/settings';

type Props = { totals: Totals; goal: number; onGoalChange: (n: number) => void; compact?: boolean };

export default function TodayCard({ totals, goal, onGoalChange, compact }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(goal));

  const left = goal - totals.calories;
  const parsed = Number(draft);
  const valid = Number.isFinite(parsed) && parsed >= MIN_GOAL && parsed <= MAX_GOAL;

  return (
    <Card>
      <Text style={type.label}>Today</Text>
      <View style={[styles.top, !compact && styles.topStacked]}>
        <ProgressRing value={totals.calories} goal={goal} size={compact ? 112 : 160} />
        <View style={[styles.summary, !compact && styles.summaryCentered]}>
          <Text style={styles.left}>{left >= 0 ? `${left} kcal left` : `${-left} kcal over`}</Text>
          <Text style={type.small}>Daily goal {goal} kcal</Text>
          {!editing ? <Button label="Edit goal" variant="ghost" small onPress={() => { setDraft(String(goal)); setEditing(true); }} /> : null}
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

      {hasMacros(totals) ? (
        <View style={styles.macros}>
          <MacroBar macros={totals} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.md },
  topStacked: { flexDirection: 'column', alignItems: 'center', gap: space.md },
  summary: { flex: 1, alignItems: 'flex-start', gap: 2 },
  summaryCentered: { alignItems: 'center', flex: 0 },
  left: { fontSize: 20, fontWeight: '700', color: colors.text, letterSpacing: -0.3 },
  edit: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md },
  input: { flex: 1, minHeight: 38, borderWidth: 1, borderColor: colors.border, borderRadius: radius.control, paddingHorizontal: 12, fontSize: 15, color: colors.text, backgroundColor: colors.surface },
  inputBad: { borderColor: colors.danger },
  err: { color: colors.danger, marginTop: space.xs },
  macros: { marginTop: space.lg },
});
