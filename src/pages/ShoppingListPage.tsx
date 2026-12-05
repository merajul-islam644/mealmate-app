import { useMemo } from "react";
import { usePlan } from "../hooks/usePlan";
import { useRecipes } from "../hooks/useRecipes";

export default function ShoppingListPage() {
  const { entries: plan } = usePlan();
  const { recipes } = useRecipes();

  const items = useMemo(() => {
    const map = new Map<string, number>();
    plan.forEach((slot) => {
      const recipe = recipes.find((r) => r.id === slot.recipeId);
      recipe?.ingredients.forEach((ing) => {
        const qty = Number(ing.quantity);
        map.set(ing.name, (map.get(ing.name) ?? 0) + (Number.isFinite(qty) ? qty : 0));
      });
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [plan, recipes]);

  if (items.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-stone-800 rounded-xl border border-gray-200 dark:border-stone-700">
        <p className="text-4xl mb-3">🛒</p>
        <p className="text-lg font-medium text-gray-700 dark:text-stone-200">Nothing to shop for yet</p>
        <p className="text-sm text-gray-500 dark:text-stone-400 mt-1">Add meals to your weekly plan first.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-stone-100 mb-1">Shopping List</h1>
      <p className="text-sm text-gray-500 dark:text-stone-400 mb-6">Aggregated from {plan.length} planned meals</p>
      <ul className="bg-white dark:bg-stone-800 rounded-xl border border-gray-200 dark:border-stone-700 divide-y divide-gray-100 dark:divide-stone-700">
        {items.map(([name, qty]) => (
          <li key={name} className="flex justify-between px-5 py-3 text-sm">
            <span className="text-gray-800 dark:text-stone-200">{name}</span>
            <span className="font-medium text-emerald-700 dark:text-emerald-400">{qty}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
