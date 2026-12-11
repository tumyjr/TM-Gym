// Prayer times computed on the phone, from the sun position. No internet needed.
// Angles follow Kemenag Indonesia: Subuh 20°, Isya 18°, Asar Shafi'i (bayangan 1×).
// Hasilnya bisa meleset 1–2 menit dari jadwal masjid; itu wajar.

import type { Reminders } from './model'

const DEG = Math.PI / 180

export type PrayerKey = 'subuh' | 'zuhur' | 'asar' | 'magrib' | 'isya'

export const PRAYER_KEYS: PrayerKey[] = ['subuh', 'zuhur', 'asar', 'magrib', 'isya']

export type City = { id: string; nama: string; lat: number; lng: number }

export const CITIES: City[] = [
  { id: 'jakarta', nama: 'Jakarta', lat: -6.2088, lng: 106.8456 },
  { id: 'bekasi', nama: 'Bekasi', lat: -6.2383, lng: 106.9756 },
  { id: 'depok', nama: 'Depok', lat: -6.4025, lng: 106.7942 },
  { id: 'tangerang', nama: 'Tangerang', lat: -6.1781, lng: 106.6319 },
  { id: 'bogor', nama: 'Bogor', lat: -6.595, lng: 106.8166 },
  { id: 'bandung', nama: 'Bandung', lat: -6.9175, lng: 107.6191 },
  { id: 'cirebon', nama: 'Cirebon', lat: -6.7063, lng: 108.557 },
  { id: 'serang', nama: 'Serang', lat: -6.1104, lng: 106.1503 },
  { id: 'semarang', nama: 'Semarang', lat: -6.9932, lng: 110.4203 },
  { id: 'solo', nama: 'Solo (Surakarta)', lat: -7.5755, lng: 110.8243 },
  { id: 'yogyakarta', nama: 'Yogyakarta', lat: -7.7971, lng: 110.3705 },
  { id: 'surabaya', nama: 'Surabaya', lat: -7.2575, lng: 112.7521 },
  { id: 'malang', nama: 'Malang', lat: -7.9666, lng: 112.6326 },
  { id: 'kediri', nama: 'Kediri', lat: -7.848, lng: 112.0178 },
  { id: 'madiun', nama: 'Madiun', lat: -7.6298, lng: 111.5239 },
  { id: 'denpasar', nama: 'Denpasar', lat: -8.6705, lng: 115.2126 },
  { id: 'mataram', nama: 'Mataram', lat: -8.5833, lng: 116.1167 },
  { id: 'kupang', nama: 'Kupang', lat: -10.1772, lng: 123.5969 },
  { id: 'banda-aceh', nama: 'Banda Aceh', lat: 5.5483, lng: 95.3238 },
  { id: 'medan', nama: 'Medan', lat: 3.5952, lng: 98.6722 },
  { id: 'padang', nama: 'Padang', lat: -0.9471, lng: 100.4172 },
  { id: 'pekanbaru', nama: 'Pekanbaru', lat: 0.5071, lng: 101.4478 },
  { id: 'jambi', nama: 'Jambi', lat: -1.6101, lng: 103.6131 },
  { id: 'palembang', nama: 'Palembang', lat: -2.9761, lng: 104.7754 },
  { id: 'bengkulu', nama: 'Bengkulu', lat: -3.8004, lng: 102.2655 },
  { id: 'bandar-lampung', nama: 'Bandar Lampung', lat: -5.4292, lng: 105.261 },
  { id: 'pangkal-pinang', nama: 'Pangkal Pinang', lat: -2.129, lng: 106.1133 },
  { id: 'batam', nama: 'Batam', lat: 1.1301, lng: 104.0529 },
  { id: 'tanjung-pinang', nama: 'Tanjung Pinang', lat: -0.9186, lng: 104.45 },
  { id: 'pontianak', nama: 'Pontianak', lat: -0.0263, lng: 109.3425 },
  { id: 'palangka-raya', nama: 'Palangka Raya', lat: -2.208, lng: 113.916 },
  { id: 'banjarmasin', nama: 'Banjarmasin', lat: -3.3186, lng: 114.5944 },
  { id: 'samarinda', nama: 'Samarinda', lat: -0.5022, lng: 117.1536 },
  { id: 'balikpapan', nama: 'Balikpapan', lat: -1.2379, lng: 116.8529 },
  { id: 'tanjung-selor', nama: 'Tanjung Selor', lat: 2.8375, lng: 117.3667 },
  { id: 'makassar', nama: 'Makassar', lat: -5.1477, lng: 119.4327 },
  { id: 'manado', nama: 'Manado', lat: 1.4748, lng: 124.8421 },
  { id: 'gorontalo', nama: 'Gorontalo', lat: 0.5435, lng: 123.0568 },
  { id: 'palu', nama: 'Palu', lat: -0.8917, lng: 119.8707 },
  { id: 'kendari', nama: 'Kendari', lat: -3.945, lng: 122.4989 },
  { id: 'mamuju', nama: 'Mamuju', lat: -2.6748, lng: 118.8885 },
  { id: 'ambon', nama: 'Ambon', lat: -3.6954, lng: 128.1814 },
  { id: 'ternate', nama: 'Ternate', lat: 0.79, lng: 127.384 },
  { id: 'manokwari', nama: 'Manokwari', lat: -0.8615, lng: 134.062 },
  { id: 'jayapura', nama: 'Jayapura', lat: -2.5916, lng: 140.669 },
  { id: 'merauke', nama: 'Merauke', lat: -8.4932, lng: 140.4018 },
]

export function cityOf(id: string): City {
  return CITIES.find((c) => c.id === id) ?? CITIES[0]
}

export function nearestCity(lat: number, lng: number): City {
  let best = CITIES[0]
  let bestD = Infinity
  for (const c of CITIES) {
    const d = (c.lat - lat) ** 2 + ((c.lng - lng) * Math.cos(lat * DEG)) ** 2
    if (d < bestD) {
      bestD = d
      best = c
    }
  }
  return best
}

function julianDay(y: number, m: number, d: number) {
  let year = y
  let month = m
  if (month <= 2) {
    year -= 1
    month += 12
  }
  const a = Math.floor(year / 100)
  const b = 2 - a + Math.floor(a / 4)
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + d + b - 1524.5
}

function sunPosition(jd: number) {
  const d = jd - 2451545.0
  const g = (357.529 + 0.98560028 * d) % 360
  const q = 280.459 + 0.98564736 * d
  const l = (q + 1.915 * Math.sin(g * DEG) + 0.02 * Math.sin(2 * g * DEG)) % 360
  const e = 23.439 - 0.00000036 * d
  const ra = Math.atan2(Math.cos(e * DEG) * Math.sin(l * DEG), Math.cos(l * DEG)) / DEG / 15
  const decl = Math.asin(Math.sin(e * DEG) * Math.sin(l * DEG)) / DEG
  const eqt = (((q / 15) % 24) + 24) % 24 - (((ra % 24) + 24) % 24)
  return { decl, eqt }
}

/** Hours from solar noon to the sun reaching an altitude. Null at extreme latitudes. */
function hourAngle(lat: number, decl: number, altitude: number): number | null {
  const cosH =
    (Math.sin(altitude * DEG) - Math.sin(lat * DEG) * Math.sin(decl * DEG)) /
    (Math.cos(lat * DEG) * Math.cos(decl * DEG))
  if (!Number.isFinite(cosH) || cosH > 1 || cosH < -1) return null
  return Math.acos(cosH) / DEG / 15
}

function fmt(hours: number, minutes = 0) {
  let total = Math.round(hours * 60) + minutes
  total = ((total % 1440) + 1440) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

/** Local clock times for one date and place. */
export function prayerTimes(date: Date, lat: number, lng: number): Record<PrayerKey, string> {
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()
  const tz = -new Date(y, m - 1, d, 12).getTimezoneOffset() / 60

  const jd = julianDay(y, m, d) - lng / (15 * 24)
  const { decl, eqt } = sunPosition(jd)
  const noon = 12 + tz - lng / 15 - eqt

  const hSunset = hourAngle(lat, decl, -0.833)
  const hFajr = hourAngle(lat, decl, -20)
  const hIsha = hourAngle(lat, decl, -18)
  // Asar: panjang bayangan sama dengan tinggi benda (madzhab Syafi'i).
  const asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat - decl) * DEG))) / DEG
  const hAsr = hourAngle(lat, decl, asrAlt)

  return {
    subuh: fmt(noon - (hFajr ?? 1.2)),
    zuhur: fmt(noon, 2),
    asar: fmt(noon + (hAsr ?? 3.5)),
    magrib: fmt(noon + (hSunset ?? 6), 2),
    isya: fmt(noon + (hIsha ?? 1.3), 2),
  }
}

export type PrayerPref = { auto: boolean; cityId: string }

/**
 * Reminder times to use for today: the sun-based times when auto is on,
 * otherwise the times the user typed in settings.
 */
export function timesOf(pref: PrayerPref, reminders: Reminders, date = new Date()): Reminders {
  const out: Reminders = { ...reminders }
  if (!pref.auto) return out
  const city = cityOf(pref.cityId)
  const t = prayerTimes(date, city.lat, city.lng)
  for (const key of PRAYER_KEYS) out[key] = t[key]
  return out
}
