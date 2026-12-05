import { Recipe } from '../types'

export function aggregateIngredients(
  recipes: Recipe[],
  plannedRecipeIds: string[],
): Map<string, string[]> {
  const byName = new Map<string, string[]>()
  for (const id of plannedRecipeIds) {
    const recipe = recipes.find(r => r.id === id)
    if (!recipe) continue
    for (const ing of recipe.ingredients) {
      const key = ing.name.trim().toLowerCase()
      if (!key) continue
      const list = byName.get(key) ?? []
      list.push(ing.quantity.trim() || 'some')
      byName.set(key, list)
    }
  }
  return byName
}
