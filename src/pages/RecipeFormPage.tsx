import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useRecipes } from "../hooks/useRecipes";
import { Button, Input, Textarea } from "../components/ui";
import { RECIPE_CATEGORIES, type RecipeCategory } from "../types";
import type { Ingredient } from "../types";

const UNIT_OPTIONS = ["", "g", "kg", "ml", "l", "tsp", "tbsp", "cup", "pcs"];

interface FormState {
  title: string;
  description: string;
  emoji: string;
  category: RecipeCategory;
  prepTime: string;
  servings: string;
  tagsText: string;
  ingredients: Ingredient[];
  stepsText: string;
}

const emptyIngredient = (): Ingredient => ({
  id: crypto.randomUUID(),
  name: "",
  quantity: "",
  unit: "",
});

export default function RecipeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { recipes, addRecipe, updateRecipe } = useRecipes();
  const existing = recipes.find((r) => r.id === id);

  const [form, setForm] = useState<FormState>(() => ({
    title: existing?.title ?? "",
    description: existing?.description ?? "",
    emoji: existing?.emoji ?? "🍽️",
    category: (existing?.tags[0] as RecipeCategory) ?? "other",
    prepTime: existing ? String(existing.prepTime) : "15",
    servings: existing ? String(existing.servings) : "2",
    tagsText: existing?.tags.slice(1).join(", ") ?? "",
    ingredients: existing
      ? existing.ingredients.map((i) => ({ ...i }))
      : [emptyIngredient()],
    stepsText: existing ? existing.steps.join("\n") : "",
  }));
  const [error, setError] = useState("");

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const setIngredient = (i: number, patch: Partial<Ingredient>) =>
    set(
      "ingredients",
      form.ingredients.map((ing, idx) => (idx === i ? { ...ing, ...patch } : ing))
    );

  const addIngredient = () =>
    set("ingredients", [...form.ingredients, emptyIngredient()]);

  const removeIngredient = (i: number) =>
    set("ingredients", form.ingredients.filter((_, idx) => idx !== i));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = form.title.trim();
    const prepTime = Number(form.prepTime);
    const servings = Number(form.servings);
    const ingredients = form.ingredients.filter((i) => i.name.trim() !== "");
    const steps = form.stepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title) return setError("Recipe title is required.");
    if (!Number.isFinite(prepTime) || prepTime < 0)
      return setError("Prep time must be a non-negative number.");
    if (!Number.isFinite(servings) || servings < 1)
      return setError("Servings must be at least 1.");
    if (ingredients.length === 0)
      return setError("Add at least one ingredient with a name.");
    if (steps.length === 0) return setError("Add at least one step.");

    const tags = [form.category, ...form.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)];

    const payload = {
      title,
      description: form.description.trim(),
      emoji: form.emoji.trim() || "🍽️",
      ingredients: ingredients.map((i) => ({ ...i, name: i.name.trim() })),
      steps,
      tags,
      prepTime,
      servings,
    };

    if (existing) {
      updateRecipe(existing.id, { ...payload, favorite: existing.favorite });
    } else {
      addRecipe({
        ...payload,
        favorite: false,
      });
    }
    navigate(existing ? `/recipes/${existing.id}` : "/");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-slate-900 dark:text-stone-100">
        {existing ? "Edit Recipe" : "New Recipe"}
      </h1>

      {error && (
        <div
          role="alert"
          className="mb-4 px-4 py-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-stone-800 p-6 rounded-2xl border border-slate-200 dark:border-stone-700">
        <div className="flex gap-3">
          <div className="w-20">
            <label htmlFor="emoji" className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-1">Emoji</label>
            <Input id="emoji" value={form.emoji} onChange={(e) => set("emoji", e.target.value)} maxLength={4} />
          </div>
          <div className="flex-1">
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-1">Title *</label>
            <Input id="title" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Chicken Curry" />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-1">Description</label>
          <Textarea id="description" rows={2} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Short description" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-1">Category</label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => set("category", e.target.value as RecipeCategory)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-slate-900 dark:text-stone-100 text-sm capitalize"
            >
              {RECIPE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prepTime" className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-1">Prep (min)</label>
            <Input id="prepTime" type="number" min={0} value={form.prepTime} onChange={(e) => set("prepTime", e.target.value)} />
          </div>
          <div>
            <label htmlFor="servings" className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-1">Servings</label>
            <Input id="servings" type="number" min={1} value={form.servings} onChange={(e) => set("servings", e.target.value)} />
          </div>
        </div>

        <div>
          <label htmlFor="tags" className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-1">Tags (comma separated)</label>
          <Input id="tags" value={form.tagsText} onChange={(e) => set("tagsText", e.target.value)} placeholder="spicy, quick" />
        </div>

        <div>
          <p className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-2">Ingredients *</p>
          <div className="space-y-2">
            {form.ingredients.map((ing, i) => (
              <div key={ing.id} className="flex gap-2 items-center">
                <input
                  aria-label={`Ingredient ${i + 1} name`}
                  value={ing.name}
                  onChange={(e) => setIngredient(i, { name: e.target.value })}
                  placeholder="Name"
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-slate-900 dark:text-stone-100 text-sm"
                />
                <input
                  aria-label={`Ingredient ${i + 1} quantity`}
                  value={ing.quantity}
                  onChange={(e) => setIngredient(i, { quantity: e.target.value })}
                  placeholder="Qty"
                  className="w-20 px-2 py-2 rounded-lg border border-slate-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-slate-900 dark:text-stone-100 text-sm"
                />
                <select
                  aria-label={`Ingredient ${i + 1} unit`}
                  value={ing.unit ?? ""}
                  onChange={(e) => setIngredient(i, { unit: e.target.value })}
                  className="w-24 px-2 py-2 rounded-lg border border-slate-300 dark:border-stone-600 bg-white dark:bg-stone-800 text-slate-900 dark:text-stone-100 text-sm"
                >
                  {UNIT_OPTIONS.map((u) => (
                    <option key={u || "none"} value={u}>{u || "—"}</option>
                  ))}
                </select>
                <Button variant="danger" onClick={() => removeIngredient(i)} disabled={form.ingredients.length === 1}>
                  ✕
                </Button>
              </div>
            ))}
          </div>
          <div className="mt-2">
            <Button variant="secondary" onClick={addIngredient}>+ Add ingredient</Button>
          </div>
        </div>

        <div>
          <label htmlFor="steps" className="block text-sm font-medium text-slate-700 dark:text-stone-300 mb-1">Steps * (one per line)</label>
          <Textarea id="steps" rows={5} value={form.stepsText} onChange={(e) => set("stepsText", e.target.value)} placeholder={"1. Heat oil\n2. Add onions"} />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit">{existing ? "Save changes" : "Create recipe"}</Button>
          <Button variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
