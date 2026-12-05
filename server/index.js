import express from 'express'
import Database from 'better-sqlite3'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(__dirname, 'data')
if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true })

const db = new Database(join(DATA_DIR, 'mealmate.db'))
db.pragma('journal_mode = WAL')

db.exec(`
CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  data TEXT NOT NULL,
  createdAt INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS meals (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  date TEXT NOT NULL,
  mealType TEXT NOT NULL,
  recipeId TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS kv (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`)

const app = express()
app.use(express.json({ limit: '2mb' }))

// NOTE: single-user demo persistence. Auth currently stays client-side;
// userId is taken from a header set by the frontend session.
function userIdOf(req) {
  return req.get('x-user-id') || 'default'
}

const recipeStmts = {
  list: db.prepare('SELECT data FROM recipes WHERE userId = ? ORDER BY createdAt DESC'),
  get: db.prepare('SELECT data FROM recipes WHERE id = ? AND userId = ?'),
  insert: db.prepare('INSERT INTO recipes (id, userId, data, createdAt) VALUES (?, ?, ?, ?)'),
  update: db.prepare('UPDATE recipes SET data = ? WHERE id = ? AND userId = ?'),
  delete: db.prepare('DELETE FROM recipes WHERE id = ? AND userId = ?'),
}

const mealStmts = {
  list: db.prepare('SELECT id, date, mealType, recipeId FROM meals WHERE userId = ?'),
  insert: db.prepare('INSERT INTO meals (id, userId, date, mealType, recipeId) VALUES (?, ?, ?, ?, ?)'),
  delete: db.prepare('DELETE FROM meals WHERE id = ? AND userId = ?'),
  deleteByDates: db.prepare('DELETE FROM meals WHERE userId = ? AND date IN (SELECT value FROM json_each(?))'),
}

app.get('/api/recipes', (req, res) => {
  const uid = userIdOf(req)
  res.json(recipeStmts.list.all(uid).map((r) => JSON.parse(r.data)))
})

app.post('/api/recipes', (req, res) => {
  const uid = userIdOf(req)
  const { id, createdAt, ...rest } = req.body ?? {}
  if (!id || typeof id !== 'string') return res.status(400).json({ error: 'id is required' })
  const created = Number.isFinite(createdAt) ? createdAt : Date.now()
  const record = { id, createdAt: created, ...rest }
  recipeStmts.insert.run(id, uid, JSON.stringify(record), created)
  res.status(201).json(record)
})

app.put('/api/recipes/:id', (req, res) => {
  const uid = userIdOf(req)
  const existing = recipeStmts.get.get(req.params.id, uid)
  if (!existing) return res.status(404).json({ error: 'Recipe not found' })
  const next = { ...JSON.parse(existing.data), ...req.body, id: req.params.id }
  recipeStmts.update.run(JSON.stringify(next), req.params.id, uid)
  res.json(next)
})

app.delete('/api/recipes/:id', (req, res) => {
  const uid = userIdOf(req)
  const info = recipeStmts.delete.run(req.params.id, uid)
  if (info.changes === 0) return res.status(404).json({ error: 'Recipe not found' })
  res.json({ ok: true })
})

app.get('/api/meals', (req, res) => {
  res.json(mealStmts.list.all(userIdOf(req)))
})

app.post('/api/meals', (req, res) => {
  const uid = userIdOf(req)
  const { id, date, mealType, recipeId } = req.body ?? {}
  if (!id || !date || !mealType || !recipeId) {
    return res.status(400).json({ error: 'id, date, mealType, recipeId are required' })
  }
  try {
    mealStmts.insert.run(id, uid, date, mealType, recipeId)
  } catch {
    return res.status(409).json({ error: 'Duplicate meal id' })
  }
  res.status(201).json({ id, date, mealType, recipeId })
})

app.delete('/api/meals/:id', (req, res) => {
  const info = mealStmts.delete.run(req.params.id, userIdOf(req))
  if (info.changes === 0) return res.status(404).json({ error: 'Meal not found' })
  res.json({ ok: true })
})

app.post('/api/meals/clear-week', (req, res) => {
  const dates = Array.isArray(req.body?.dates) ? req.body.dates : []
  if (dates.length === 0) return res.status(400).json({ error: 'dates[] required' })
  mealStmts.deleteByDates.run(userIdOf(req), JSON.stringify(dates))
  res.json({ ok: true })
})

app.get('/api/kv/:key', (req, res) => {
  const row = db.prepare('SELECT value FROM kv WHERE key = ?').get(req.params.key)
  res.json(row ? JSON.parse(row.value) : null)
})

app.put('/api/kv/:key', (req, res) => {
  db.prepare('INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run(req.params.key, JSON.stringify(req.body ?? null))
  res.json({ ok: true })
})

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`MealMate API listening on http://localhost:${PORT}`))
