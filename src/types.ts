export type RecipeCategory =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack'
  | 'dessert'
  | 'drink'
  | 'other'

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  'breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'drink', 'other',
]

export interface Ingredient {
  id: string
  name: string
  quantity: string
  unit?: string
}

export interface Recipe {
  id: string
  title: string
  description: string
  emoji: string
  ingredients: Ingredient[]
  steps: string[]
  tags: string[]
  prepTime: number // minutes
  servings: number
  favorite: boolean
  createdAt: number
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface MealEntry {
  id: string
  date: string // yyyy-mm-dd
  mealType: MealType
  recipeId: string
}

export const MEAL_TYPES: { id: MealType; label: string; icon: string }[] = [
  { id: 'breakfast', label: 'Breakfast', icon: '🌅' },
  { id: 'lunch', label: 'Lunch', icon: '☀️' },
  { id: 'dinner', label: 'Dinner', icon: '🌙' },
  { id: 'snack', label: 'Snack', icon: '🍪' },
]

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function mondayOf(date: Date): string {
  const d = new Date(date)
  const day = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - day)
  return d.toISOString().slice(0, 10)
}

export function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

export function formatDayLabel(dateStr: string): string {
  const d = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (d.getTime() === today.getTime()) return 'Today'
  const dayIdx = (d.getDay() + 6) % 7
  return `${DAYS[dayIdx]} ${d.getDate()}/${d.getMonth() + 1}`
}
