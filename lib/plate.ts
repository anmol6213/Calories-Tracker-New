import type { FoodItem } from './schema';

export type Bubble = { key: string; label: string; kcal: number; x: number; y: number; r: number; more?: number };

const MAX_BUBBLES = 7;

/**
 * Lay food items out as katori bubbles on a round thali.
 * Area is proportional to calories. Positions are on a ring so bubbles never overlap and stay on the plate.
 * Returns coordinates relative to the plate centre, in the same unit as `size`.
 */
export function layoutPlate(items: FoodItem[], size: number): Bubble[] {
  if (items.length === 0) return [];

  const sorted = [...items].sort((a, b) => b.calories - a.calories);
  let shown = sorted.slice(0, MAX_BUBBLES);
  let rest = sorted.slice(MAX_BUBBLES);
  const data = shown.map((i) => ({ label: i.name, kcal: i.calories, more: undefined as number | undefined }));
  if (rest.length > 0) {
    data[data.length - 1] = { label: `+${rest.length + 1} more`, kcal: rest.reduce((s, i) => s + i.calories, 0) + shown[shown.length - 1].calories, more: rest.length + 1 };
  }

  const n = data.length;
  const usable = size * 0.46; // keep a rim of plate visible
  const ring = n === 1 ? 0 : n === 2 ? size * 0.2 : size * 0.27;
  const chord = n === 1 ? Infinity : n === 2 ? ring * 0.95 : ring * Math.sin(Math.PI / n) * 0.93;
  const cap = Math.min(usable - ring, chord, size * 0.3);
  const maxKcal = Math.max(...data.map((d) => d.kcal), 1);

  return data.map((d, i) => {
    const r = Math.max(cap * 0.5, cap * Math.sqrt(d.kcal / maxKcal));
    const angle = n === 2 ? (i === 0 ? Math.PI : 0) : -Math.PI / 2 + (2 * Math.PI * i) / n;
    return {
      key: `${i}-${d.label}`,
      label: d.label,
      kcal: d.kcal,
      x: n === 1 ? 0 : Math.cos(angle) * ring,
      y: n === 1 ? 0 : Math.sin(angle) * ring,
      r,
      more: d.more,
    };
  });
}

/** Short label that fits a bubble: drops the bracketed description and trims length. */
export function shortName(name: string, max: number): string {
  const base = name.replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim() || name;
  return base.length > max ? `${base.slice(0, Math.max(1, max - 1)).trimEnd()}…` : base;
}
