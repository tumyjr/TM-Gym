// Reads the daily log: which items are done, how many sets that means, streaks,
// and a CSV export. All the counting lives here so the screens stay thin.

import { exerciseOf } from './exercises'
import { addDays, dayKey, fmtTarget, type Item } from './model'
import { FULL_SESSION, SALAT_SESSIONS, familyOf } from './program'
import type { State } from './store'

const ALL_SESSIONS = [...SALAT_SESSIONS, FULL_SESSION]

export const ITEM_INDEX: Record<string, { sessionKey: string; item: Item }> = {}
for (const session of ALL_SESSIONS) {
  for (const block of session.blocks) {
    for (const item of block.items) ITEM_INDEX[item.key] = { sessionKey: session.key, item }
  }
}

type LevelState = Pick<State, 'levels'>

export function levelOf(state: LevelState, familyKey: string) {
  const family = familyOf(familyKey)
  const idx = Math.min(state.levels[familyKey] ?? 0, family.levels.length - 1)
  return family.levels[idx]
}

export function levelIndex(state: LevelState, familyKey: string) {
  const family = familyOf(familyKey)
  return Math.min(state.levels[familyKey] ?? 0, family.levels.length - 1)
}

export function exerciseOfItem(state: LevelState, item: Item) {
  return exerciseOf(levelOf(state, item.familyKey).exerciseId)
}

export function setsDoneOn(state: Pick<State, 'done'>, day: string) {
  let total = 0
  for (const key of state.done[day] ?? []) {
    const meta = ITEM_INDEX[key]
    if (meta) total += meta.item.sets
  }
  return total
}

export function daysWithWork(n: number, end = dayKey()) {
  const out: string[] = []
  for (let i = n - 1; i >= 0; i--) out.push(addDays(end, -i))
  return out
}

export function streakOf(done: State['done'], today = dayKey()) {
  let key = today
  if ((done[key] ?? []).length === 0) key = addDays(key, -1)
  let count = 0
  while ((done[key] ?? []).length > 0) {
    count += 1
    key = addDays(key, -1)
  }
  return count
}

export function sessionsTouchedOn(state: Pick<State, 'done'>, day: string) {
  const keys = new Set<string>()
  for (const key of state.done[day] ?? []) {
    const meta = ITEM_INDEX[key]
    if (meta) keys.add(meta.sessionKey)
  }
  return [...keys]
}

export function buildCsv(state: Pick<State, 'done' | 'levels'>) {
  const rows = [['tanggal', 'sesi', 'gerakan', 'target', 'set', 'level']]
  const days = Object.keys(state.done).sort()
  for (const day of days) {
    for (const key of state.done[day]) {
      const meta = ITEM_INDEX[key]
      if (!meta) continue
      const level = levelOf(state, meta.item.familyKey)
      rows.push([
        day,
        meta.sessionKey,
        exerciseOf(level.exerciseId).nama,
        fmtTarget(level),
        String(meta.item.sets),
        String(levelIndex(state, meta.item.familyKey) + 1),
      ])
    }
  }
  return rows.map((r) => r.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n')
}

export function downloadCsv(state: Pick<State, 'done' | 'levels'>) {
  const blob = new Blob([buildCsv(state)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tm-gym-${dayKey()}.csv`
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}
