import { uid } from './storage'

const USERS_KEY = 'rmp.users.v1'
const SESSION_KEY = 'rmp.session.v1'

export type User = { id: string; name: string; email: string; password: string }
export type Session = { userId: string; email: string; name: string }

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

/** Notifies SPA subscribers when the session changes (login/logout). */
const listeners = new Set<() => void>()
function emit() {
  listeners.forEach((l) => l())
}

let cachedSession: Session | null | undefined

export const auth = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },

  getSession(): Session | null {
    if (cachedSession === undefined) {
      cachedSession = read<Session | null>(SESSION_KEY, null)
    }
    return cachedSession
  },

  signup(name: string, email: string, password: string): { ok: true } | { ok: false; error: string } {
    const cleanEmail = email.trim().toLowerCase()
    const users = read<User[]>(USERS_KEY, [])
    if (users.some((u) => u.email === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    const user: User = { id: uid(), name: name.trim(), email: cleanEmail, password }
    write(USERS_KEY, [...users, user])
    const session: Session = { userId: user.id, email: user.email, name: user.name }
    write(SESSION_KEY, session)
    emit()
    return { ok: true }
  },

  login(email: string, password: string): { ok: true } | { ok: false; error: string } {
    const cleanEmail = email.trim().toLowerCase()
    const users = read<User[]>(USERS_KEY, [])
    const user = users.find((u) => u.email === cleanEmail)
    if (!user || user.password !== password) {
      return { ok: false, error: 'Invalid email or password.' }
    }
    const session: Session = { userId: user.id, email: user.email, name: user.name }
    write(SESSION_KEY, session)
    cachedSession = session
    emit()
    return { ok: true }
  },

  logout() {
    localStorage.removeItem(SESSION_KEY)
    cachedSession = null
    emit()
  },
}
