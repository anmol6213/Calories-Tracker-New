import { dayKey } from './history';
import type { FoodItem, HistoryEntry, MealType } from './schema';

export const PORTIONS = [0.5, 0.75, 1, 1.5, 2] as const;

export type Macros = { protein: number; carbs: number; fat: number };
export type Totals = Macros & { calories: number };

const r = (n: number) => Math.round(n);
const scale = (n: number | undefined, f: number) => (n === undefined ? undefined : Math.round(n * f * 10) / 10);

/** Multiply every item by a portion factor (0.5 = half a serving). */
export function scaleItems(items: FoodItem[], factor: number): FoodItem[] {
  return items.map((i) => ({
    ...i,
    calories: r(i.calories * factor),
    proteinG: scale(i.proteinG, factor),
    carbsG: scale(i.carbsG, factor),
    fatG: scale(i.fatG, factor),
  }));
}

export function totalsOf(items: FoodItem[]): Totals {
  const t: Totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const i of items) {
    t.calories += i.calories;
    t.protein += i.proteinG ?? 0;
    t.carbs += i.carbsG ?? 0;
    t.fat += i.fatG ?? 0;
  }
  return { calories: r(t.calories), protein: r(t.protein), carbs: r(t.carbs), fat: r(t.fat) };
}

export const hasMacros = (m: Macros) => m.protein + m.carbs + m.fat > 0;

export function mealTypeForHour(hour: number): MealType {
  if (hour >= 5 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 16) return 'lunch';
  if (hour >= 16 && hour < 22) return 'dinner';
  return 'snack';
}

export const MEAL_LABEL: Record<MealType, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' };

export function totalsForDay(entries: HistoryEntry[], day: string): Totals {
  return totalsOf(entries.filter((e) => dayKey(e.createdAt) === day).flatMap((e) => e.items));
}

export const MEAL_KEYS = ['breakfast', 'lunch', 'dinner', 'snack', 'other'] as const;
export type MealKey = (typeof MEAL_KEYS)[number];
export type MealBreakdown = Record<MealKey, number>;

const emptyBreakdown = (): MealBreakdown => ({ breakfast: 0, lunch: 0, dinner: 0, snack: 0, other: 0 });

/** Calories per meal type for one day. Entries saved before meal types existed count as "other". */
export function caloriesByMeal(entries: HistoryEntry[], day: string): MealBreakdown {
  const out = emptyBreakdown();
  for (const e of entries) if (dayKey(e.createdAt) === day) out[e.mealType ?? 'other'] += e.totalCalories;
  return out;
}

export type DayPoint = { day: string; label: string; total: number; isToday: boolean; meals: MealBreakdown };

/** Last `days` calendar days ending today, oldest first, with zero-filled gaps. */
export function recentDays(entries: HistoryEntry[], now: Date = new Date(), days = 7): DayPoint[] {
  const sums = new Map<string, number>();
  for (const e of entries) sums.set(dayKey(e.createdAt), (sums.get(dayKey(e.createdAt)) ?? 0) + e.totalCalories);

  const out: DayPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = dayKey(d.toISOString());
    out.push({
      day: key,
      label: d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3),
      total: sums.get(key) ?? 0,
      isToday: i === 0,
      meals: caloriesByMeal(entries, key),
    });
  }
  return out;
}
