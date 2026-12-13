import { caloriesByMeal, mealTypeForHour, recentDays, scaleItems, totalsForDay, totalsOf } from '../lib/nutrition';
import type { HistoryEntry } from '../lib/schema';

const items = [
  { name: 'Dal', calories: 180, proteinG: 10, carbsG: 25, fatG: 5 },
  { name: 'Rice', calories: 210 },
];

describe('scaleItems / totalsOf', () => {
  it('scales calories and macros, leaving missing macros undefined', () => {
    const half = scaleItems(items, 0.5);
    expect(half[0]).toMatchObject({ calories: 90, proteinG: 5, carbsG: 12.5, fatG: 2.5 });
    expect(half[1].proteinG).toBeUndefined();
  });

  it('does not mutate the input', () => {
    scaleItems(items, 2);
    expect(items[0].calories).toBe(180);
  });

  it('sums calories and macros, treating missing macros as zero', () => {
    expect(totalsOf(items)).toEqual({ calories: 390, protein: 10, carbs: 25, fat: 5 });
  });
});

describe('mealTypeForHour', () => {
  it.each([
    [7, 'breakfast'],
    [13, 'lunch'],
    [19, 'dinner'],
    [23, 'snack'],
    [2, 'snack'],
  ])('hour %i is %s', (h, m) => expect(mealTypeForHour(h as number)).toBe(m));
});

const entry = (iso: string, total: number): HistoryEntry => ({ id: iso, createdAt: iso, items: [{ name: 'x', calories: total }], totalCalories: total });

describe('recentDays / totalsForDay', () => {
  const now = new Date(2026, 11, 12, 12, 0, 0);
  const entries = [entry(new Date(2026, 11, 12, 9).toISOString(), 300), entry(new Date(2026, 11, 12, 19).toISOString(), 500), entry(new Date(2026, 11, 10, 9).toISOString(), 700)];

  it('returns 7 zero-filled days ending today, oldest first', () => {
    const d = recentDays(entries, now);
    expect(d).toHaveLength(7);
    expect(d[6]).toMatchObject({ day: '2026-12-12', total: 800, isToday: true });
    expect(d[4]).toMatchObject({ day: '2026-12-10', total: 700 });
    expect(d[5].total).toBe(0);
    expect(d[0].day).toBe('2026-12-06');
  });

  it('totals one day', () => {
    expect(totalsForDay(entries, '2026-12-12').calories).toBe(800);
    expect(totalsForDay(entries, '2026-12-01').calories).toBe(0);
  });
});

describe('caloriesByMeal', () => {
  const at = (h: number, total: number, mealType?: HistoryEntry['mealType']): HistoryEntry => ({
    id: `${h}-${total}`,
    createdAt: new Date(2026, 11, 12, h).toISOString(),
    mealType,
    items: [{ name: 'x', calories: total }],
    totalCalories: total,
  });

  it('splits one day by meal type and counts untyped entries as other', () => {
    const entries = [at(8, 300, 'breakfast'), at(13, 500, 'lunch'), at(14, 100, 'lunch'), at(20, 400), { ...at(9, 999, 'dinner'), createdAt: new Date(2026, 11, 11, 9).toISOString() }];
    expect(caloriesByMeal(entries, '2026-12-12')).toEqual({ breakfast: 300, lunch: 600, dinner: 0, snack: 0, other: 400 });
  });

  it('is carried into recentDays', () => {
    const d = recentDays([at(8, 300, 'breakfast')], new Date(2026, 11, 12, 12));
    expect(d[6].meals.breakfast).toBe(300);
  });
});
