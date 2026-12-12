import AsyncStorage from '@react-native-async-storage/async-storage';

export const GOAL_KEY = 'ct.goal.v1';
export const DEFAULT_GOAL = 2000;
export const MIN_GOAL = 800;
export const MAX_GOAL = 6000;

export const clampGoal = (n: number) => Math.min(MAX_GOAL, Math.max(MIN_GOAL, Math.round(n)));

export async function loadGoal(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(GOAL_KEY);
    const n = raw === null ? NaN : Number(raw);
    return Number.isFinite(n) ? clampGoal(n) : DEFAULT_GOAL;
  } catch {
    return DEFAULT_GOAL;
  }
}

export async function saveGoal(n: number): Promise<number> {
  const v = clampGoal(n);
  await AsyncStorage.setItem(GOAL_KEY, String(v));
  return v;
}
