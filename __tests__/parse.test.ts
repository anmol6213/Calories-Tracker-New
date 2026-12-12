import { extractJson, normalizeResult } from '../lib/server/parse';
import { analysisResultSchema } from '../lib/schema';

describe('extractJson', () => {
  it('reads plain JSON', () => expect(extractJson('{"a":1}')).toEqual({ a: 1 }));
  it('reads fenced JSON with chatter around it', () => {
    expect(extractJson('Here you go:\n```json\n{"a":2}\n```\nDone')).toEqual({ a: 2 });
  });
  it('throws when there is no JSON', () => expect(() => extractJson('sorry, no')).toThrow());
});

describe('normalizeResult', () => {
  it('recomputes the total and ignores the model total', () => {
    const r = normalizeResult({ isFood: true, totalCalories: 99999, items: [{ name: 'Rice', calories: 200.4 }, { name: 'Dal', calories: 150 }] });
    expect(r.totalCalories).toBe(350);
  });

  it('accepts the legacy foodItems key', () => {
    expect(normalizeResult({ foodItems: [{ name: 'Apple', calories: 95 }] }).items).toHaveLength(1);
  });

  it('clamps bad calories and drops nameless items', () => {
    const r = normalizeResult({ items: [{ name: 'A', calories: -5 }, { name: 'B', calories: 'abc' }, { name: 'C', calories: 1e9 }, { calories: 10 }] });
    expect(r.items.map((i) => i.calories)).toEqual([0, 0, 5000]);
  });

  it('returns an empty non-food result', () => {
    expect(normalizeResult({ isFood: false, items: [{ name: 'x', calories: 1 }] })).toMatchObject({ isFood: false, items: [], totalCalories: 0 });
  });

  it('handles garbage input and always matches the schema', () => {
    for (const bad of [null, 'text', 42, [], {}]) {
      expect(analysisResultSchema.safeParse(normalizeResult(bad)).success).toBe(true);
    }
  });

  it('caps the number of items and text length', () => {
    const many = Array.from({ length: 100 }, (_, i) => ({ name: `Item ${i}`.padEnd(200, 'x'), calories: 1 }));
    const r = normalizeResult({ items: many });
    expect(r.items).toHaveLength(30);
    expect(r.items[0].name.length).toBeLessThanOrEqual(80);
  });
});

describe('normalizeResult macros', () => {
  it('keeps clamped macros and leaves missing ones undefined', () => {
    const r = normalizeResult({ items: [{ name: 'Paneer', calories: 300, proteinG: '18.26', carbsG: -4, fatG: 99999 }, { name: 'Roti', calories: 100 }] });
    expect(r.items[0]).toMatchObject({ proteinG: 18.3, carbsG: 0, fatG: 2000 });
    expect(r.items[1].proteinG).toBeUndefined();
    expect(analysisResultSchema.safeParse(r).success).toBe(true);
  });
});
