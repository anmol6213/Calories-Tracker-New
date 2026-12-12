import { z } from 'zod';

export const MAX_ITEMS = 30;

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export type MealType = (typeof MEAL_TYPES)[number];

const grams = z.number().finite().min(0).max(2000).optional();

export const foodItemSchema = z.object({
  name: z.string().trim().min(1).max(80),
  quantity: z.string().trim().max(60).optional(),
  calories: z.number().finite().min(0).max(5000),
  proteinG: grams,
  carbsG: grams,
  fatG: grams,
});

export const analysisResultSchema = z.object({
  isFood: z.boolean(),
  items: z.array(foodItemSchema).max(MAX_ITEMS),
  totalCalories: z.number().finite().min(0),
  notes: z.string().trim().max(300).optional(),
});

export type FoodItem = z.infer<typeof foodItemSchema>;
export type AnalysisResult = z.infer<typeof analysisResultSchema>;

export const historyEntrySchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().min(1),
  mealType: z.enum(MEAL_TYPES).optional(),
  items: z.array(foodItemSchema).max(MAX_ITEMS),
  totalCalories: z.number().finite().min(0),
});

export type HistoryEntry = z.infer<typeof historyEntrySchema>;
