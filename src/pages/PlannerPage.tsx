import { useMemo, useState } from "react";
import { usePlan } from "../hooks/usePlan";
import { useRecipes } from "../hooks/useRecipes";
import { Button } from "../components/ui";
import { DAYS, MEAL_TYPES, mondayOf } from "../types";
import type { MealType } from "../types";

function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export default function PlannerPage() {
  const { entries, addEntry, removeEntry, clearWeek } = usePlan();
  const { recipes } = useRecipes();
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [picker, setPicker] = useState<{ date: string; mealType: MealType } | null>(null);

  const weekDates = useMemo(
    () => DAYS.map((_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  const entryCount = entries.filter((e) => weekDates.includes(e.date)).length;

  if (recipes.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-xl border border-gray-200 dark:bg-stone-800 dark:border-stone-700">
        <p className="text-4xl mb-3">📅</p>
        <p className="text-lg font-medium text-gray-700 dark:text-stone-200">No recipes yet</p>
        <p className="text-sm text-gray-500 mt-1 dark:text-stone-400">Create a recipe first, then plan your week.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-stone-100">Weekly Plan</h1>
          <p className="text-sm text-gray-500 dark:text-stone-400">
            {entryCount} meal{entryCount === 1 ? "" : "s"} this week
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => setWeekStart(addDays(weekStart, -7))}>
            ← Prev
          </Button>
          <Button variant="secondary" onClick={() => setWeekStart(mondayOf(new Date()))}>
            This week
          </Button>
          <Button variant="secondary" onClick={() => setWeekStart(addDays(weekStart, 7))}>
            Next →
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (entryCount > 0 && window.confirm("Clear all meals for this week?")) clearWeek(weekDates);
            }}
          >
            Clear week
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {weekDates.map((date, i) => (
          <div key={date} className="bg-white rounded-xl border border-gray-200 p-3 flex flex-col dark:bg-stone-800 dark:border-stone-700">
            <div className="flex items-baseline justify-between mb-3">
              <span className="font-semibold text-gray-900 dark:text-stone-100">{DAYS[i]}</span>
              <span className="text-xs text-gray-400 dark:text-stone-500">{date.slice(5)}</span>
            </div>

            <div className="space-y-2 flex-1">
              {MEAL_TYPES.map((mt) => {
                const slotEntries = entries.filter((e) => e.date === date && e.mealType === mt.id);
                return (
                  <div key={mt.id}>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-stone-500 mb-1">
                      {mt.icon} {mt.label}
                    </p>
                    {slotEntries.map((e) => {
                      const recipe = recipes.find((r) => r.id === e.recipeId);
                      return (
                        <div
                          key={e.id}
                          className="flex items-center gap-1 bg-emerald-50 rounded-lg px-2 py-1.5 mb-1 dark:bg-emerald-900/40"
                        >
                          <span className="text-xs font-medium text-emerald-900 truncate flex-1 dark:text-emerald-200">
                            {recipe ? recipe.title : "Deleted recipe"}
                          </span>
                          <button
                            onClick={() => removeEntry(e.id)}
                            className="text-emerald-600 hover:text-red-600 text-xs px-1"
                            aria-label={`Remove ${recipe?.title ?? "meal"}`}
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })}
                    <button
                      onClick={() => setPicker({ date, mealType: mt.id })}
                      className="w-full text-left text-xs text-gray-400 dark:text-stone-500 hover:text-emerald-600 border border-dashed border-gray-200 dark:border-stone-600 hover:border-emerald-300 rounded-lg px-2 py-1 transition-colors"
                    >
                      + add
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {picker && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50"
          onClick={() => setPicker(null)}
        >
          <div
            className="bg-white rounded-xl shadow-xl max-w-sm w-full p-5 dark:bg-stone-800"
            onClick={(ev) => ev.stopPropagation()}
          >
            <h2 className="font-semibold text-gray-900 mb-3 dark:text-stone-100">Add a recipe</h2>
            <ul className="max-h-72 overflow-y-auto divide-y divide-gray-100 dark:divide-stone-700">
              {recipes.map((r) => (
                <li key={r.id}>
                  <button
                    className="w-full text-left px-2 py-2 rounded-lg hover:bg-emerald-50 transition-colors dark:hover:bg-stone-700"
                    onClick={() => {
                      addEntry(picker.date, picker.mealType, r.id);
                      setPicker(null);
                    }}
                  >
                    <span className="text-sm font-medium text-gray-900 dark:text-stone-100">{r.title}</span>
                    <span className="block text-xs text-gray-400 dark:text-stone-500">
                      {r.prepTime} min · serves {r.servings}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 text-right">
              <Button variant="secondary" onClick={() => setPicker(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
