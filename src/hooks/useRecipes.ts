import { useCallback, useEffect, useState } from 'react';
import type { Recipe } from '../types';
import { api } from '../lib/api';

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api.recipes
      .list()
      .then((list) => {
        if (!cancelled) setRecipes(list);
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

  const addRecipe = useCallback((data: Omit<Recipe, 'id' | 'createdAt'>) => {
    const recipe: Recipe = { ...data, id: crypto.randomUUID(), createdAt: Date.now() };
    setRecipes((prev) => [recipe, ...prev]);
    api.recipes.create(recipe).catch((e: Error) => setError(e.message));
  }, []);

  const updateRecipe = useCallback((id: string, data: Omit<Recipe, 'id' | 'createdAt'>) => {
    setRecipes((prev) => prev.map((r) => (r.id === id ? { ...r, ...data } : r)));
    api.recipes.update(id, data).catch((e: Error) => setError(e.message));
  }, []);

  const deleteRecipe = useCallback((id: string) => {
    setRecipes((prev) => prev.filter((r) => r.id !== id));
    api.recipes.remove(id).catch((e: Error) => setError(e.message));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setRecipes((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, favorite: !r.favorite } : r));
      const changed = next.find((r) => r.id === id);
      if (changed) api.recipes.update(id, { favorite: changed.favorite }).catch((e: Error) => setError(e.message));
      return next;
    });
  }, []);

  return { recipes, loading, error, addRecipe, updateRecipe, deleteRecipe, toggleFavorite };
}
