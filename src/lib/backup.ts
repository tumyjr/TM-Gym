// Whole-app backup as JSON: levels, history, reminders and settings in one file.
// CSV stays for reading in a spreadsheet; this file is for restoring.

import { dayKey } from './model'
import type { State } from './store'

export function buildBackup(state: State) {
  return JSON.stringify({ app: 'tm-gym', savedAt: new Date().toISOString(), state }, null, 2)
}

export function downloadJson(state: State) {
  const blob = new Blob([buildBackup(state)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `tm-gym-${dayKey()}.json`
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** Accepts our own file, or a bare state object. Returns null when it is not ours. */
export function parseBackup(text: string): State | null {
  try {
    const raw = JSON.parse(text) as { state?: State } | State
    const state = 'state' in raw && raw.state ? raw.state : (raw as State)
    if (!state || typeof state !== 'object') return null
    if (state.version !== 1) return null
    if (!state.done || typeof state.done !== 'object') return null
    if (!state.levels || typeof state.levels !== 'object') return null
    if (!state.reminders || typeof state.reminders !== 'object') return null
    return state
  } catch {
    return null
  }
}
