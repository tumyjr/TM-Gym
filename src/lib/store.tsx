import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { dayKey, type Mode, type Reminders } from './model'
import type { PrayerPref } from './prayer'
import { FULL_SESSION, SALAT_SESSIONS } from './program'
import { readJson, removeKey, writeJson } from './storage'

const KEY = 'tmgym.v1'

export type State = {
  /** Bumped when the shape changes, so old saved data is dropped cleanly. */
  version: 1
  mode: Mode
  installedAt: number
  /** Chosen level index per family. */
  levels: Record<string, number>
  /** When the current level was picked, for the "2 minggu" hint. */
  levelSince: Record<string, number>
  /** Families whose level-up hint was put off, until this epoch ms. */
  levelLater: Record<string, number>
  /** Completed item keys, per local day. */
  done: Record<string, string[]>
  /** Waist size in cm, per local day. One note a week is enough. */
  waist: Record<string, number>
  /** A set sequence that is not finished yet, so the timer can pick it up again. */
  run: { day: string; itemKey: string; setIdx: number } | null
  reminders: Reminders
  /** Follow the real sun-based prayer times for the chosen city. */
  prayer: PrayerPref
  sound: boolean
  /** Seconds of rest between sets inside the timer. */
  rest: number
  /** Reminder notifications that fire while the app is closed. */
  notif: boolean
}

function defaults(): State {
  const now = Date.now()
  const levels: Record<string, number> = {}
  const levelSince: Record<string, number> = {}
  const levelLater: Record<string, number> = {}
  for (const s of SALAT_SESSIONS) {
    for (const b of s.blocks) for (const item of b.items) levels[item.familyKey] = 0
  }
  for (const b of FULL_SESSION.blocks) for (const item of b.items) levels[item.familyKey] = levels[item.familyKey] ?? 0
  for (const key of Object.keys(levels)) levelSince[key] = now
  const reminders: Reminders = { penuh: '17:00' }
  for (const s of SALAT_SESSIONS) reminders[s.key] = s.waktu
  return {
    version: 1,
    mode: 'salat',
    installedAt: now,
    levels,
    levelSince,
    levelLater,
    done: {},
    waist: {},
    run: null,
    reminders,
    prayer: { auto: true, cityId: 'jakarta' },
    sound: true,
    rest: 30,
    notif: false,
  }
}

function load(): State {
  const saved = readJson<State | null>(KEY, null)
  if (!saved || saved.version !== 1) return defaults()
  const base = defaults()
  return {
    ...base,
    ...saved,
    levels: { ...saved.levels },
    levelSince: { ...saved.levelSince },
    levelLater: { ...(saved.levelLater ?? {}) },
    done: saved.done ?? {},
    waist: saved.waist ?? {},
    run: saved.run ?? null,
    prayer: { ...base.prayer, ...(saved.prayer ?? {}) },
  }
}

type Store = State & {
  setMode: (mode: Mode) => void
  setLevel: (familyKey: string, index: number) => void
  /** Put the level-up hint off for a week. */
  setLevelLater: (familyKey: string) => void
  levelOf: (familyKey: string) => number
  toggleItem: (itemKey: string, day?: string) => void
  setItems: (itemKeys: string[], done: boolean, day?: string) => void
  /** Save the waist note for a day; replaces the note of that day. */
  setWaist: (cm: number, day?: string) => void
  /** Keep or drop the unfinished set sequence. */
  setRun: (run: State['run']) => void
  /** Replace everything with a restored backup. */
  restore: (next: State) => void
  setReminder: (key: string, value: string) => void
  setPrayerAuto: (on: boolean) => void
  setCity: (cityId: string) => void
  setSound: (on: boolean) => void
  setRest: (seconds: number) => void
  setNotif: (on: boolean) => void
  resetAll: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => writeJson(KEY, state), [state])

  // Two tabs stay in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return
      try {
        setState(JSON.parse(e.newValue) as State)
      } catch {
        /* ignore a broken write */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setMode = useCallback((mode: Mode) => setState((s) => ({ ...s, mode })), [])

  const setLevel = useCallback((familyKey: string, index: number) => {
    setState((s) => ({ ...s, levels: { ...s.levels, [familyKey]: index }, levelSince: { ...s.levelSince, [familyKey]: Date.now() } }))
  }, [])

  const setLevelLater = useCallback((familyKey: string) => {
    const week = Date.now() + 7 * 86_400_000
    setState((s) => ({ ...s, levelLater: { ...s.levelLater, [familyKey]: week } }))
  }, [])

  const restore = useCallback((next: State) => {
    const base = defaults()
    setState({
      ...base,
      ...next,
      levels: { ...base.levels, ...next.levels },
      levelSince: { ...(next.levelSince ?? {}) },
      levelLater: { ...(next.levelLater ?? {}) },
      done: next.done ?? {},
      waist: next.waist ?? {},
      run: null,
      prayer: { ...base.prayer, ...(next.prayer ?? {}) },
    })
  }, [])

  const toggleItem = useCallback((itemKey: string, day = dayKey()) => {
    setState((s) => {
      const list = s.done[day] ?? []
      const next = list.includes(itemKey) ? list.filter((x) => x !== itemKey) : [...list, itemKey]
      return { ...s, done: { ...s.done, [day]: next } }
    })
  }, [])

  const setItems = useCallback((itemKeys: string[], done: boolean, day = dayKey()) => {
    setState((s) => {
      const list = new Set(s.done[day] ?? [])
      for (const key of itemKeys) {
        if (done) list.add(key)
        else list.delete(key)
      }
      return { ...s, done: { ...s.done, [day]: [...list] } }
    })
  }, [])

  const setWaist = useCallback((cm: number, day = dayKey()) => {
    setState((s) => ({ ...s, waist: { ...s.waist, [day]: cm } }))
  }, [])

  const setRun = useCallback((run: State['run']) => {
    setState((s) => ({ ...s, run }))
  }, [])

  const setReminder = useCallback((key: string, value: string) => {
    setState((s) => ({ ...s, reminders: { ...s.reminders, [key]: value } }))
  }, [])

  const setPrayerAuto = useCallback((auto: boolean) => {
    setState((s) => ({ ...s, prayer: { ...s.prayer, auto } }))
  }, [])

  const setCity = useCallback((cityId: string) => {
    setState((s) => ({ ...s, prayer: { ...s.prayer, cityId, auto: true } }))
  }, [])

  const setSound = useCallback((sound: boolean) => setState((s) => ({ ...s, sound })), [])

  const setRest = useCallback((rest: number) => setState((s) => ({ ...s, rest })), [])

  const setNotif = useCallback((notif: boolean) => setState((s) => ({ ...s, notif })), [])

  const resetAll = useCallback(() => {
    removeKey(KEY)
    setState({ ...defaults(), installedAt: Date.now(), done: { [dayKey()]: [] } })
  }, [])

  const levelOf = useCallback((familyKey: string) => state.levels[familyKey] ?? 0, [state.levels])

  const value = useMemo<Store>(
    () => ({
      ...state,
      setMode,
      setLevel,
      setLevelLater,
      levelOf,
      toggleItem,
      setItems,
      setWaist,
      setRun,
      restore,
      setReminder,
      setPrayerAuto,
      setCity,
      setSound,
      setRest,
      setNotif,
      resetAll,
    }),
    [
      state,
      setMode,
      setLevel,
      setLevelLater,
      levelOf,
      toggleItem,
      setItems,
      setWaist,
      setRun,
      restore,
      setReminder,
      setPrayerAuto,
      setCity,
      setSound,
      setRest,
      setNotif,
      resetAll,
    ],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const store = useContext(Ctx)
  if (!store) throw new Error('useStore outside StoreProvider')
  return store
}

/** Re-renders on an interval so clocks and countdowns stay current. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), ms)
    return () => window.clearInterval(t)
  }, [ms])
  return now
}
