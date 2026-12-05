import { useEffect, useState } from 'react';
import type { Recipe } from '../types';

const KEY = 'mp_recipes_v1';

function load(): Recipe[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Recipe[]) : [];
  } catch {
    return [];
  }
}

export function useRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>(() => load());

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(recipes));
    } catch {
      /* storage full or blocked */
    }
  }, [recipes]);

  const addRecipe = (data: Omit<Recipe, 'id' | 'createdAt'>) =>
    setRecipes((prev) => [
      { ...data, id: crypto.randomUUID(), createdAt: Date.now() },
      ...prev,
    ]);

  const updateRecipe = (id: string, data: Omit<Recipe, 'id' | 'createdAt'>) =>
    setRecipes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...data } : r))
    );

  const deleteRecipe = (id: string) =>
    setRecipes((prev) => prev.filter((r) => r.id !== id));

  const toggleFavorite = (id: string) =>
    setRecipes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, favorite: !r.favorite } : r))
    );

  return { recipes, addRecipe, updateRecipe, deleteRecipe, toggleFavorite };
}
