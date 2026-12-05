import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useRecipes } from "../hooks/useRecipes";
import { usePlan } from "../hooks/usePlan";
import { Badge, Button, Tag } from "../components/ui";
import type { MealType } from "../types";

export default function RecipeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { recipes, deleteRecipe } = useRecipes();
  const { addEntry } = usePlan();
  const [added, setAdded] = useState(false);

  const recipe = useMemo(() => recipes.find((r) => r.id === id), [recipes, id]);

  if (!recipe) {
    return (
      <div className="text-center py-20">
        <p className="text-lg font-medium text-slate-700 dark:text-stone-300">Recipe not found.</p>
        <Link to="/" className="text-orange-600 hover:underline mt-4 inline-block">← Back to recipes</Link>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm(`Delete "${recipe.title}"? This cannot be undone.`)) {
      deleteRecipe(recipe.id);
      navigate("/");
    }
  };

  const handleAddToPlan = (mealType: MealType) => {
    const today = new Date().toISOString().slice(0, 10);
    addEntry(today, mealType, recipe.id);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="text-orange-600 hover:underline text-sm">← All recipes</Link>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => navigate(`/recipes/${recipe.id}/edit`)}>Edit</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </div>

      <header className="mb-8">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <Badge>{recipe.prepTime} min</Badge>
          <Badge>{recipe.servings} servings</Badge>
          {recipe.favorite && <Badge>⭐ Favorite</Badge>}
          {recipe.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-stone-100">{recipe.title}</h1>
        <p className="text-slate-600 dark:text-stone-400 mt-2">{recipe.description}</p>
      </header>

      <div className="flex flex-wrap gap-2 mb-8">
        <Button variant="ghost" onClick={() => handleAddToPlan('breakfast')}>+ Plan: Breakfast</Button>
        <Button variant="ghost" onClick={() => handleAddToPlan('lunch')}>+ Plan: Lunch</Button>
        <Button variant="ghost" onClick={() => handleAddToPlan('dinner')}>+ Plan: Dinner</Button>
        <Button variant="ghost" onClick={() => handleAddToPlan('snack')}>+ Plan: Snack</Button>
        {added && <span className="text-sm text-emerald-600 self-center font-medium">Added to today's plan ✓</span>}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-stone-800 rounded-2xl border border-slate-200 dark:border-stone-700 p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-stone-100 mb-4">Ingredients</h2>
          <ul className="space-y-2">
            {recipe.ingredients.map((ing) => (
              <li key={ing.id} className="flex justify-between text-sm border-b border-slate-100 dark:border-stone-700 pb-2 last:border-0">
                <span className="text-slate-700 dark:text-stone-300">{ing.name}</span>
                <span className="text-slate-500 dark:text-stone-400 font-medium">{ing.quantity}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white dark:bg-stone-800 dark:border-stone-700 rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-stone-100 mb-4">Steps</h2>
          <ol className="space-y-3 list-decimal list-inside">
            {recipe.steps.map((step, i) => (
              <li key={i} className="text-sm text-slate-700 dark:text-stone-300">{step}</li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
