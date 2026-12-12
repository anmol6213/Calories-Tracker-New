import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_GOAL, GOAL_KEY, MAX_GOAL, MIN_GOAL, loadGoal, saveGoal } from '../lib/settings';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('goal settings', () => {
  it('defaults when nothing is saved', async () => expect(await loadGoal()).toBe(DEFAULT_GOAL));

  it('saves and loads a goal', async () => {
    expect(await saveGoal(2300)).toBe(2300);
    expect(await loadGoal()).toBe(2300);
  });

  it('clamps out-of-range values', async () => {
    expect(await saveGoal(10)).toBe(MIN_GOAL);
    expect(await saveGoal(999999)).toBe(MAX_GOAL);
  });

  it('falls back on corrupted storage', async () => {
    await AsyncStorage.setItem(GOAL_KEY, 'abc');
    expect(await loadGoal()).toBe(DEFAULT_GOAL);
  });
});
