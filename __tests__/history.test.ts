import AsyncStorage from '@react-native-async-storage/async-storage';
import { HISTORY_KEY, MAX_ENTRIES, addEntry, clearHistory, dayKey, groupByDay, loadHistory, removeEntry, todayTotal } from '../lib/history';

beforeEach(async () => {
  await AsyncStorage.clear();
});

const items = [{ name: 'Rice', calories: 200 }];

describe('history', () => {
  it('adds, loads (newest first) and removes entries', async () => {
    const a = await addEntry(items, 200, new Date('2026-12-01T08:00:00'));
    const b = await addEntry(items, 300, new Date('2026-12-02T08:00:00'));
    expect((await loadHistory()).map((e) => e.id)).toEqual([b.id, a.id]);
    await removeEntry(a.id);
    expect((await loadHistory()).map((e) => e.id)).toEqual([b.id]);
  });

  it('survives corrupted storage', async () => {
    await AsyncStorage.setItem(HISTORY_KEY, '{not json');
    expect(await loadHistory()).toEqual([]);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([{ id: 'x' }, 5]));
    expect(await loadHistory()).toEqual([]);
  });

  it('caps stored entries', async () => {
    for (let i = 0; i < MAX_ENTRIES + 5; i++) await addEntry(items, 1);
    expect((await loadHistory()).length).toBe(MAX_ENTRIES);
  }, 30000);

  it('groups by local day with totals, newest day first', async () => {
    await addEntry(items, 100, new Date('2026-12-01T08:00:00'));
    await addEntry(items, 250, new Date('2026-12-01T19:00:00'));
    await addEntry(items, 400, new Date('2026-12-02T09:00:00'));
    const g = groupByDay(await loadHistory());
    expect(g.map((x) => [x.day, x.total])).toEqual([['2026-12-02', 400], ['2026-12-01', 350]]);
  });

  it('computes today total and clears', async () => {
    const now = new Date('2026-12-05T12:00:00');
    await addEntry(items, 120, new Date('2026-12-05T08:00:00'));
    await addEntry(items, 80, new Date('2026-12-04T08:00:00'));
    expect(todayTotal(await loadHistory(), now)).toBe(120);
    await clearHistory();
    expect(await loadHistory()).toEqual([]);
  });

  it('stores the meal type and still loads old entries without one', async () => {
    const e = await addEntry(items, 200, new Date('2026-12-01T08:00:00'), 'breakfast');
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify([e, { id: 'old', createdAt: '2026-11-01T08:00:00.000Z', items, totalCalories: 50 }]));
    const loaded = await loadHistory();
    expect(loaded.map((x) => x.mealType)).toEqual(['breakfast', undefined]);
  });

  it('dayKey uses the local calendar date', () => {
    expect(dayKey(new Date(2026, 11, 5, 23, 30).toISOString())).toBe('2026-12-05');
  });
});
