import AsyncStorage from '@react-native-async-storage/async-storage';
import { historyEntrySchema, type FoodItem, type HistoryEntry, type MealType } from './schema';

export const HISTORY_KEY = 'ct.history.v1';
export const MAX_ENTRIES = 500;

export async function loadHistory(): Promise<HistoryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Drop anything that does not match the schema instead of crashing on corrupted data.
    return parsed.flatMap((e) => {
      const r = historyEntrySchema.safeParse(e);
      return r.success ? [r.data] : [];
    });
  } catch {
    return [];
  }
}

async function save(entries: HistoryEntry[]) {
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
}

export async function addEntry(
  items: FoodItem[],
  totalCalories: number,
  now: Date = new Date(),
  mealType?: MealType,
): Promise<HistoryEntry> {
  const entry: HistoryEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now.toISOString(),
    mealType,
    items,
    totalCalories,
  };
  await save([entry, ...(await loadHistory())]);
  return entry;
}

export async function removeEntry(id: string) {
  await save((await loadHistory()).filter((e) => e.id !== id));
}

export async function clearHistory() {
  await AsyncStorage.removeItem(HISTORY_KEY);
}

/** Local calendar day key, e.g. 2026-12-05 */
export function dayKey(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export type DayGroup = { day: string; total: number; entries: HistoryEntry[] };

export function groupByDay(entries: HistoryEntry[]): DayGroup[] {
  const map = new Map<string, DayGroup>();
  for (const e of entries) {
    const k = dayKey(e.createdAt);
    const g = map.get(k) ?? { day: k, total: 0, entries: [] };
    g.total += e.totalCalories;
    g.entries.push(e);
    map.set(k, g);
  }
  return [...map.values()].sort((a, b) => (a.day < b.day ? 1 : -1));
}

export function todayTotal(entries: HistoryEntry[], now: Date = new Date()): number {
  const k = dayKey(now.toISOString());
  return entries.filter((e) => dayKey(e.createdAt) === k).reduce((s, e) => s + e.totalCalories, 0);
}
