import type { MealEntry, Recipe } from '../types'

/**
 * Thin typed client for the SQLite-backed API (server/index.js).
 * The session's userId travels in an x-user-id header so each
 * account keeps its own rows.
 */
const BASE = '/api'

function userId(): string {
  try {
    const raw = localStorage.getItem('rmp.session.v1')
    const session = raw ? (JSON.parse(raw) as { userId?: string }) : null
    return session?.userId || 'default'
  } catch {
    return 'default'
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId(),
      ...(init?.headers ?? {}),
    },
  })
  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = (await res.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      /* non-JSON error body */
    }
    throw new Error(message)
  }
  return (await res.json()) as T
}

export const api = {
  recipes: {
    list: () => request<Recipe[]>('/recipes'),
    create: (recipe: Recipe) => request<Recipe>('/recipes', { method: 'POST', body: JSON.stringify(recipe) }),
    update: (id: string, patch: Partial<Recipe>) =>
      request<Recipe>(`/recipes/${id}`, { method: 'PUT', body: JSON.stringify(patch) }),
    remove: (id: string) => request<{ ok: true }>(`/recipes/${id}`, { method: 'DELETE' }),
  },
  meals: {
    list: () => request<MealEntry[]>('/meals'),
    create: (entry: MealEntry) =>
      request<MealEntry>('/meals', { method: 'POST', body: JSON.stringify(entry) }),
    remove: (id: string) => request<{ ok: true }>(`/meals/${id}`, { method: 'DELETE' }),
    clearWeek: (dates: string[]) =>
      request<{ ok: true }>('/meals/clear-week', { method: 'POST', body: JSON.stringify({ dates }) }),
  },
  kv: {
    get: <T>(key: string) => request<T | null>(`/kv/${key}`),
    set: <T>(key: string, value: T) =>
      request<{ ok: true }>(`/kv/${key}`, { method: 'PUT', body: JSON.stringify(value) }),
  },
}
