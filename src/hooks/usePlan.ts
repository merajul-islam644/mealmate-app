import { useEffect, useState } from 'react';
import type { MealEntry } from '../types';

const KEY = 'mp_plan_v1';

function load(): MealEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as MealEntry[]) : [];
  } catch {
    return [];
  }
}

export function usePlan() {
  const [entries, setEntries] = useState<MealEntry[]>(() => load());

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      /* storage full or blocked */
    }
  }, [entries]);

  const addEntry = (date: string, mealType: MealEntry['mealType'], recipeId: string) =>
    setEntries((prev) => [
      ...prev,
      { id: crypto.randomUUID(), date, mealType, recipeId },
    ]);

  const removeEntry = (id: string) =>
    setEntries((prev) => prev.filter((e) => e.id !== id));

  const clearWeek = (dates: string[]) =>
    setEntries((prev) => prev.filter((e) => !dates.includes(e.date)));

  return { entries, addEntry, removeEntry, clearWeek };
}
