import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecipes } from '../hooks/useRecipes';
import { RecipeCard } from '../components/RecipeCard';
import { Button, EmptyState } from '../components/ui';




export default function RecipesPage() {
  const navigate = useNavigate();
  const { recipes, toggleFavorite, deleteRecipe } = useRecipes();
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState<string>('all');
  const [favOnly, setFavOnly] = useState(false);

  const allTags = useMemo(() => [...new Set(recipes.flatMap((r) => r.tags))].sort(), [recipes]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes
      .filter((r) => !favOnly || r.favorite)
      .filter((r) => tag === 'all' || r.tags.includes(tag))
      .filter((r) => !q || r.title.toLowerCase().includes(q)
        || r.tags.some((t) => t.toLowerCase().includes(q))
        || r.ingredients.some((i) => i.name.toLowerCase().includes(q)));
  }, [recipes, query, tag, favOnly]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-stone-100">My Recipes</h1>
        <Button onClick={() => navigate('/recipes/new')}>+ New Recipe</Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search recipes, tags or ingredients…"
          aria-label="Search recipes"
          className="flex-1 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-400 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:placeholder-stone-500"
        />
        <select
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          aria-label="Filter by tag"
          className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-400 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
        >
          <option value="all">All tags</option>
          {allTags.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-900 cursor-pointer select-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100">
          <input
            type="checkbox"
            checked={favOnly}
            onChange={(e) => setFavOnly(e.target.checked)}
            className="accent-orange-500"
          />
          Favorites only
        </label>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={recipes.length === 0 ? '🍳' : '🔍'}
          title={recipes.length === 0 ? 'No recipes yet' : 'No recipes match your filters'}
          hint={recipes.length === 0
            ? 'Create your first recipe to get started.'
            : 'Try clearing the search, tag or favorites filter.'}
          action={<Button onClick={() => navigate('/recipes/new')}>+ New Recipe</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r) => (
            <RecipeCard
              key={r.id}
              recipe={r}
              onOpen={() => navigate(`/recipes/${r.id}`)}
              onToggleFav={() => toggleFavorite(r.id)}
              onDelete={() => deleteRecipe(r.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
