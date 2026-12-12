import { MAX_ITEMS, type AnalysisResult } from '../schema';

/** Pull the first JSON object out of a model reply (handles ```json fences and chatter). */
export function extractJson(text: string): unknown {
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('No JSON object found');
  return JSON.parse(candidate.slice(start, end + 1));
}

const clampCalories = (n: unknown): number => {
  const v = typeof n === 'number' ? n : Number(n);
  if (!Number.isFinite(v)) return 0;
  return Math.min(5000, Math.max(0, Math.round(v)));
};

const optGrams = (n: unknown): number | undefined => {
  if (n === undefined || n === null || n === '') return undefined;
  const v = typeof n === 'number' ? n : Number(n);
  if (!Number.isFinite(v)) return undefined;
  return Math.min(2000, Math.max(0, Math.round(v * 10) / 10));
};

const cleanText = (v: unknown, max: number): string | undefined => {
  if (typeof v !== 'string') return undefined;
  const t = v.replace(/\s+/g, ' ').trim().slice(0, max);
  return t.length ? t : undefined;
};

/**
 * Turn whatever the model returned into our strict result shape.
 * The total is always recomputed here; the model's own total is ignored.
 */
export function normalizeResult(raw: unknown): AnalysisResult {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const list = Array.isArray(obj.items) ? obj.items : Array.isArray(obj.foodItems) ? obj.foodItems : [];

  const items = list
    .slice(0, MAX_ITEMS)
    .map((entry) => {
      const e = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
      const name = cleanText(e.name, 80);
      if (!name) return null;
      return {
        name,
        quantity: cleanText(e.quantity, 60),
        calories: clampCalories(e.calories),
        proteinG: optGrams(e.proteinG),
        carbsG: optGrams(e.carbsG),
        fatG: optGrams(e.fatG),
      };
    })
    .filter((i): i is NonNullable<typeof i> => i !== null);

  const isFood = obj.isFood === false ? false : items.length > 0;

  return {
    isFood,
    items: isFood ? items : [],
    totalCalories: isFood ? items.reduce((sum, i) => sum + i.calories, 0) : 0,
    notes: cleanText(obj.notes, 300),
  };
}
