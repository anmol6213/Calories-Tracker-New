import { layoutPlate, shortName } from '../lib/plate';

const mk = (n: number, base = 100) => Array.from({ length: n }, (_, i) => ({ name: `Item ${i}`, calories: base + i * 40 }));
const SIZE = 300;

describe('layoutPlate', () => {
  it('returns nothing for no items', () => expect(layoutPlate([], SIZE)).toEqual([]));

  it('centres a single item', () => {
    const [b] = layoutPlate(mk(1), SIZE);
    expect(b.x).toBe(0);
    expect(b.y).toBe(0);
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 9, 15])('keeps %i items on the plate without overlap', (n) => {
    const bubbles = layoutPlate(mk(n), SIZE);
    expect(bubbles.length).toBeLessThanOrEqual(7);
    for (const b of bubbles) expect(Math.hypot(b.x, b.y) + b.r).toBeLessThanOrEqual(SIZE / 2);
    for (let i = 0; i < bubbles.length; i++)
      for (let j = i + 1; j < bubbles.length; j++) {
        const gap = Math.hypot(bubbles[i].x - bubbles[j].x, bubbles[i].y - bubbles[j].y) - bubbles[i].r - bubbles[j].r;
        expect(gap).toBeGreaterThanOrEqual(-0.01);
      }
  });

  it('makes higher calorie items larger', () => {
    const b = layoutPlate([{ name: 'Big', calories: 600 }, { name: 'Small', calories: 60 }], SIZE);
    const big = b.find((x) => x.label === 'Big')!;
    const small = b.find((x) => x.label === 'Small')!;
    expect(big.r).toBeGreaterThan(small.r);
  });

  it('merges the overflow into one "more" bubble and keeps the calorie total', () => {
    const items = mk(10);
    const bubbles = layoutPlate(items, SIZE);
    expect(bubbles).toHaveLength(7);
    expect(bubbles[6].more).toBe(4);
    expect(bubbles.reduce((s, b) => s + b.kcal, 0)).toBe(items.reduce((s, i) => s + i.calories, 0));
  });
});

describe('shortName', () => {
  it('drops the bracketed description', () => expect(shortName('Turai bhaji (ridge gourd curry)', 30)).toBe('Turai bhaji'));
  it('truncates long names', () => expect(shortName('Extraordinarily long dish name', 10).length).toBeLessThanOrEqual(10));
  it('falls back to the full name when only brackets exist', () => expect(shortName('(Roti)', 10)).toBeTruthy());
});
