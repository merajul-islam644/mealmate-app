import { Recipe, MealEntry } from '../types'

const RECIPES_KEY = 'rmp.recipes.v1'
const MEALS_KEY = 'rmp.meals.v1'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('Storage write failed', e)
  }
}

export const recipeRepo = {
  list: (): Recipe[] => read<Recipe[]>(RECIPES_KEY, []),
  save: (recipes: Recipe[]) => write(RECIPES_KEY, recipes),
}

export const mealRepo = {
  list: (): MealEntry[] => read<MealEntry[]>(MEALS_KEY, []),
  save: (meals: MealEntry[]) => write(MEALS_KEY, meals),
}

const PROFILE_KEY = 'rmp.profile.v1'
const SETTINGS_KEY = 'rmp.settings.v1'

export type Profile = {
  name: string
  email: string
  bio: string
}

export type Settings = {
  theme: 'light' | 'dark'
  units: 'metric' | 'imperial'
  emailNotifications: boolean
  weeklySummary: boolean
}

export const DEFAULT_PROFILE: Profile = { name: 'Meal Mate', email: 'chef@kitchenly.app', bio: '' }
export const DEFAULT_SETTINGS: Settings = {
  theme: 'light',
  units: 'metric',
  emailNotifications: true,
  weeklySummary: false,
}

export const profileRepo = {
  get: (): Profile => read<Profile>(PROFILE_KEY, DEFAULT_PROFILE),
  save: (profile: Profile) => write(PROFILE_KEY, profile),
}

export const settingsRepo = {
  get: (): Settings => ({ ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(SETTINGS_KEY, {}) }),
  save: (settings: Settings) => write(SETTINGS_KEY, settings),
}

export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}
