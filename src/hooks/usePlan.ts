import { useCallback, useEffect, useState } from 'react';
import type { MealEntry } from '../types';
import { api } from '../lib/api';

export function usePlan() {
  const [entries, setEntries] = useState<MealEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.meals
      .list()
      .then((list) => {
        if (!cancelled) setEntries(list);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const addEntry = useCallback((date: string, mealType: MealEntry['mealType'], recipeId: string) => {
    const entry: MealEntry = { id: crypto.randomUUID(), date, mealType, recipeId };
    setEntries((prev) => [...prev, entry]);
    api.meals.create(entry).catch((e: Error) => setError(e.message));
  }, []);

  const removeEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    api.meals.remove(id).catch((e: Error) => setError(e.message));
  }, []);

  const clearWeek = useCallback((dates: string[]) => {
    setEntries((prev) => prev.filter((e) => !dates.includes(e.date)));
    api.meals.clearWeek(dates).catch((e: Error) => setError(e.message));
  }, []);

  return { entries, loading, error, addEntry, removeEntry, clearWeek };
}
