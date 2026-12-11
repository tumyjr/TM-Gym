// Shared types and small date helpers. Everything is stored as epoch ms and
// local date keys (YYYY-MM-DD), so a user's day matches their phone clock.

export const MIN = 60_000
export const DAY = 86_400_000

export type Mode = 'salat' | 'penuh'
export type Unit = 'rep' | 'detik'

/** One step of a movement family: which demo to show and what to hit. */
export type Level = {
  exerciseId: string
  target: number
  unit: Unit
  perSide?: boolean
  note: string
}

export type Item = {
  /** Stable key: `session:index`, also the key used in the daily log. */
  key: string
  familyKey: string
  sets: number
}

export type Block = { judul: string; items: Item[] }

export type SessionDef = {
  key: string
  judul: string
  waktu: string
  ringkas: string
  blocks: Block[]
}

export type Reminders = Record<string, string>

export function newId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

export function dayKey(t: number = Date.now()) {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function startOfDay(t: number) {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function addDays(key: string, delta: number) {
  const d = new Date(`${key}T00:00:00`)
  d.setDate(d.getDate() + delta)
  return dayKey(d.getTime())
}

export function fmtTarget(level: Level) {
  const unit = level.unit === 'detik' ? 'detik' : 'rep'
  return `${level.target} ${unit}${level.perSide ? '/sisi' : ''}`
}

export function fmtDateLong(key: string) {
  return new Date(`${key}T00:00:00`).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function fmtDateShort(key: string) {
  return new Date(`${key}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

export function weekdayShort(key: string) {
  return new Date(`${key}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'short' })
}

export function fmtClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Minutes until a HH:MM reminder today. Negative when it already passed. */
export function minutesUntil(hhmm: string, now = Date.now()) {
  const [h, m] = hhmm.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return null
  const target = new Date(now)
  target.setHours(h, m, 0, 0)
  return Math.round((target.getTime() - now) / MIN)
}
