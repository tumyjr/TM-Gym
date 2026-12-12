// Local reminders for the training session: they fire even when the app is
// closed, because Android holds the alarm itself. Times come from the same
// sun-based prayer clock as the dashboard.
//
// Perpustakaan: @capacitor/local-notifications. Di browser tidak ada, jadi
// semua fungsi di sini aman dipanggil dan hanya mengembalikan status.

import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'

import type { Mode, Reminders } from './model'
import { PRAYER_KEYS, timesOf, type PrayerPref } from './prayer'
import { sessionsOf, totalSets } from './program'

const CHANNEL = 'latihan'
const DAYS_AHEAD = 30
const ID_BASE: Record<string, number> = { subuh: 1101, zuhur: 1102, asar: 1103, magrib: 1104, isya: 1105, penuh: 1120 }
const ID_STEP = 10
/** Room for 30 days of 6 reminders. */
const ID_RANGE = 320

export type NotifyStatus = 'ok' | 'denied' | 'unsupported' | 'off'

export type NotifyInput = {
  mode: Mode
  prayer: PrayerPref
  reminders: Reminders
  /** User switch in Setelan. */
  on: boolean
}

export function nativeNotifications() {
  return Capacitor.isNativePlatform()
}

function ourIds(): number[] {
  const ids: number[] = []
  for (const base of Object.values(ID_BASE)) for (let i = 0; i < ID_RANGE; i += 1) ids.push(base + i * ID_STEP)
  return ids
}

function atTime(hhmm: string, day: Date): Date | null {
  const [h, m] = hhmm.split(':').map(Number)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null
  const d = new Date(day)
  d.setHours(h, m, 0, 0)
  return d
}

async function makeChannel() {
  if (Capacitor.getPlatform() !== 'android') return
  try {
    await LocalNotifications.createChannel({
      id: CHANNEL,
      name: 'Pengingat latihan',
      description: 'Sesi latihan setelah salat, mengikuti jam salat kota kamu.',
      importance: 4,
      visibility: 1,
      vibration: true,
    })
  } catch {
    /* channel lama sudah ada */
  }
}

/** Only checks. It never shows the Android dialog on its own. */
async function allowed(): Promise<boolean> {
  try {
    const now = await LocalNotifications.checkPermissions()
    return now.display === 'granted'
  } catch {
    return false
  }
}

/** Shows the Android permission dialog. Call this only from a user tap. */
export async function askPermission(): Promise<boolean> {
  try {
    const asked = await LocalNotifications.requestPermissions()
    return asked.display === 'granted'
  } catch {
    return false
  }
}

/**
 * Replace every scheduled reminder with a fresh 7-day plan.
 * Calls schedule() again on each app open, so a new city or a new manual time
 * takes effect at once.
 */
export async function syncReminders(input: NotifyInput): Promise<NotifyStatus> {
  if (!nativeNotifications()) return 'unsupported'

  try {
    if (!input.on) {
      const pending = await LocalNotifications.getPending()
      const mine = pending.notifications.filter((n) => ourIds().includes(n.id))
      if (mine.length) await LocalNotifications.cancel({ notifications: mine.map((n) => ({ id: n.id })) })
      return 'off'
    }

    if (!(await allowed())) return 'denied'
    await makeChannel()

    // Drop yesterday's plan before writing the new one.
    const pending = await LocalNotifications.getPending()
    const mine = pending.notifications.filter((n) => ourIds().includes(n.id))
    if (mine.length) await LocalNotifications.cancel({ notifications: mine.map((n) => ({ id: n.id })) })

    const sessions = sessionsOf(input.mode)
    const now = Date.now() + 30_000 // jangan jadwalkan yang sudah lewat
    const list: Parameters<typeof LocalNotifications.schedule>[0]['notifications'] = []

    for (let day = 0; day < DAYS_AHEAD; day += 1) {
      const date = new Date()
      date.setDate(date.getDate() + day)
      const times = timesOf(input.prayer, input.reminders, date)

      for (const session of sessions) {
        const keys = input.mode === 'salat' ? PRAYER_KEYS : ['penuh']
        if (!keys.includes(session.key)) continue
        const at = atTime(times[session.key] ?? session.waktu, date)
        if (!at || at.getTime() < now) continue

        const id = (ID_BASE[session.key] ?? 1120) + day * ID_STEP
        list.push({
          id,
          title: 'Waktunya latihan abs',
          body: `${session.judul} · ${totalSets(session)} set. ${session.ringkas}`,
          channelId: CHANNEL,
          schedule: { at, allowWhileIdle: true },
        })
      }
    }

    if (list.length) await LocalNotifications.schedule({ notifications: list })
    return 'ok'
  } catch {
    return 'unsupported'
  }
}
