import { Recipe } from '../types';
import { Tag } from './ui';

export function RecipeCard({ recipe, onOpen, onToggleFav, onDelete }: {
  recipe: Recipe; onOpen: () => void; onToggleFav: () => void; onDelete: () => void;
}) {
  return (
    <div className="bg-white dark:bg-stone-800 rounded-xl border border-slate-200 dark:border-stone-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <div className="h-24 bg-gradient-to-br from-orange-400 via-amber-400 to-rose-400 flex items-center justify-center">
        <span className="text-4xl" aria-hidden>{recipe.emoji || '🍽️'}</span>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <button onClick={onOpen} className="text-left font-semibold text-slate-800 dark:text-stone-100 hover:text-orange-600 leading-snug">
            {recipe.title}
          </button>
          <div className="flex items-center gap-1">
            <button
              onClick={onToggleFav}
              aria-label={recipe.favorite ? 'Remove from favorites' : 'Add to favorites'}
              className="text-lg leading-none focus:outline-none focus:ring-2 focus:ring-orange-300 rounded"
            >
              {recipe.favorite ? '⭐' : '☆'}
            </button>
            <button
              onClick={onDelete}
              aria-label={`Delete ${recipe.title}`}
              className="text-sm text-slate-400 hover:text-red-600 dark:text-stone-500 dark:hover:text-red-400 px-1 rounded focus:outline-none focus:ring-2 focus:ring-red-300"
            >
              ✕
            </button>
          </div>
        </div>
        <p className="text-sm text-slate-500 dark:text-stone-400 mt-1 line-clamp-2">{recipe.description || 'No description'}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-slate-500 dark:text-stone-400">⏱ {recipe.prepTime} min · 🍴 {recipe.servings}</span>
          <div className="flex gap-1 flex-wrap justify-end">
            {recipe.tags.slice(0, 2).map((t) => <Tag key={t}>{t}</Tag>)}
          </div>
        </div>
      </div>
    </div>
  );
}
