import { Download, Upload } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'

import { Bar, Btn, Card, Stat } from '../components/ui'
import { downloadJson, parseBackup } from '../lib/backup'
import { dayKey, fmtDateLong, fmtDateShort, weekdayShort, addDays } from '../lib/model'
import { downloadCsv, ITEM_INDEX, levelOf, setsDoneOn, streakOf, daysWithWork } from '../lib/log'
import { useStore } from '../lib/store'
import { exerciseOf } from '../lib/exercises'

/** Sets per day that the chart treats as a full day. */
const TARGET = 12
/** Most rows shown; each row is one week of 7 days. */
const HEAT_WEEKS = 5
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export function Progress() {
  const store = useStore()
  const today = dayKey()
  const [toast, setToast] = useState<string | null>(null)
  const file = useRef<HTMLInputElement | null>(null)

  const week = useMemo(() => daysWithWork(7), [])
  const weekSets = week.reduce((sum, d) => sum + setsDoneOn(store, d), 0)
  const maxSets = Math.max(1, ...week.map((d) => setsDoneOn(store, d)))

  // First day of use: the first day with real work, or the install day.
  const firstDay = useMemo(() => {
    const worked = Object.keys(store.done)
      .filter((d) => (store.done[d] ?? []).length > 0)
      .sort()
    const install = dayKey(store.installedAt)
    const first = worked[0] ?? install
    return first < install ? first : install
  }, [store.done, store.installedAt])

  // Weeks start on Sunday so rows line up with the weekday labels above.
  // Show only the weeks since first use, at most five.
  const heat = useMemo(() => {
    const sundayOf = (key: string) => {
      const d = new Date(`${key}T00:00:00`)
      d.setDate(d.getDate() - d.getDay())
      return d
    }
    const thisSunday = sundayOf(today)
    const firstSunday = sundayOf(firstDay)
    const earliest = new Date(thisSunday)
    earliest.setDate(thisSunday.getDate() - (HEAT_WEEKS - 1) * 7)
    const from = firstSunday < earliest ? earliest : firstSunday
    const weeks = Math.min(HEAT_WEEKS, Math.round((thisSunday.getTime() - from.getTime()) / (7 * 86_400_000)) + 1)
    const days: string[] = []
    for (let i = 0; i < weeks * 7; i += 1) {
      const d = new Date(from)
      d.setDate(from.getDate() + i)
      days.push(dayKey(d.getTime()))
    }
    return { days, weeks }
  }, [today, firstDay])

  const history = useMemo(() => {
    return Object.keys(store.done)
      .filter((d) => (store.done[d] ?? []).length > 0)
      .sort((a, b) => (a < b ? 1 : -1))
      .slice(0, 21)
  }, [store.done])

  const totalItems = Object.values(store.done).reduce((n, keys) => n + keys.length, 0)

  const say = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 3200)
  }

  const onFile = async (f: File | undefined) => {
    if (!f) return
    const next = parseBackup(await f.text())
    if (!next) {
      say('File cadangan tidak terbaca. Pastikan file .json dari TM-Gym.')
      return
    }
    if (!window.confirm('Ganti semua data di HP ini dengan isi file cadangan?')) return
    store.restore(next)
    say('Cadangan dipulihkan.')
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-4 px-4 pt-3">
      <div className="grid grid-cols-3 gap-2.5">
        <Stat label="Streak" value={`${streakOf(store.done)}h`} />
        <Stat label="Set / minggu" value={weekSets} hint="7 hari terakhir" />
        <Stat label="Total gerakan" value={totalItems} hint="gerakan selesai" />
      </div>

      <Card>
        <div className="flex items-baseline justify-between">
          <h2 className="text-[0.95rem] font-bold">Set per hari</h2>
          <span className="flex items-center gap-1.5 text-2xs text-faint">
            <span className="inline-block h-0 w-4 border-t border-dashed border-volt/60" />
            target {TARGET}
          </span>
        </div>
        <div className="mt-3 flex items-end gap-1.5">
          {week.map((d) => (
            <Bar key={d} value={setsDoneOn(store, d)} max={maxSets} target={TARGET} label={weekdayShort(d)} active={d === today} />
          ))}
        </div>
        <p className="mt-3 text-xs text-faint">
          Hari ini {setsDoneOn(store, today)} set. Target Mode Salat sekitar 12–14 set per hari.
        </p>
      </Card>

      <Card>
        <div className="flex items-baseline justify-between">
          <h2 className="text-[0.95rem] font-bold">
            {heat.weeks} minggu terakhir
          </h2>
          <span className="text-2xs text-faint">makin terang, makin banyak</span>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5 text-center text-2xs text-faint">
          {WEEKDAYS.map((d) => (
            <span key={d} className="font-semibold">
              {d}
            </span>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {heat.days.map((d) => {
            const sets = setsDoneOn(store, d)
            const empty = d > today || d < firstDay
            return (
              <div
                key={d}
                title={empty ? `${fmtDateShort(d)} · belum` : `${fmtDateShort(d)} · ${sets} set`}
                className={
                  empty
                    ? 'aspect-square rounded-[7px] border border-dashed border-line/60'
                    : `aspect-square rounded-[7px] ${heatTone(sets)} ${d === today ? 'ring-1 ring-volt' : ''}`
                }
              />
            )
          })}
        </div>
        <div className="mt-2.5 flex items-center justify-between text-2xs text-faint">
          <span>
            {firstDay >= heat.days[0]
              ? `Mulai ${fmtDateShort(firstDay)}`
              : `${fmtDateShort(heat.days[0])} – ${fmtDateShort(heat.days[heat.days.length - 1])}`}
          </span>
          <span className="flex items-center gap-1">
            0
            <span className="size-2.5 rounded-sm bg-shell" />
            <span className="size-2.5 rounded-sm bg-volt/25" />
            <span className="size-2.5 rounded-sm bg-volt/50" />
            <span className="size-2.5 rounded-sm bg-volt" />
            {TARGET}+
          </span>
          <span>hari ini</span>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-[0.95rem] font-bold">Riwayat</h2>
          <Btn
            variant="ghost"
            size="sm"
            icon={<Download className="size-4" />}
            onClick={() => {
              downloadCsv(store)
              say('File CSV dibuat. Cek folder Download.')
            }}
          >
            CSV
          </Btn>
        </div>

        {history.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Belum ada latihan tercatat. Mulai dari tab Hari Ini.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {history.map((d) => (
              <li key={d} className="py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[0.9rem] font-semibold">{fmtDateLong(d)}</p>
                  <p className="tabular text-xs font-bold text-volt">{setsDoneOn(store, d)} set</p>
                </div>
                <p className="mt-0.5 truncate text-xs text-faint">{namesFor(store, d)}</p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-2xs leading-relaxed text-faint">
          Data disimpan di HP ini saja. Kalau aplikasi dihapus, riwayat ikut hilang. Ekspor CSV untuk arsip, atau simpan cadangan JSON
          supaya bisa dipulihkan.
        </p>

        <div className="mt-3 flex gap-2">
          <Btn
            variant="dark"
            size="sm"
            className="flex-1"
            icon={<Download className="size-4" />}
            onClick={() => {
              downloadJson(store)
              say('Cadangan JSON dibuat. Cek folder Download.')
            }}
          >
            Cadangkan
          </Btn>
          <Btn variant="dark" size="sm" className="flex-1" icon={<Upload className="size-4" />} onClick={() => file.current?.click()}>
            Pulihkan
          </Btn>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              void onFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>
      </Card>

      {toast && <p className="rounded-xl bg-volt px-4 py-2.5 text-center text-sm font-semibold text-volt-ink">{toast}</p>}

      <p className="pb-2 text-center text-2xs text-faint">Mulai {fmtDateLong(addDays(today, 0))} · TM-Gym v1</p>
    </div>
  )
}

function heatTone(sets: number) {
  if (sets <= 0) return 'bg-shell/70'
  if (sets < 4) return 'bg-volt/25'
  if (sets < 8) return 'bg-volt/50'
  if (sets < TARGET) return 'bg-volt/75'
  return 'bg-volt'
}

function namesFor(store: ReturnType<typeof useStore>, day: string) {
  const names = (store.done[day] ?? [])
    .map((key) => {
      const meta = ITEM_INDEX[key]
      if (!meta) return null
      return exerciseOf(levelOf(store, meta.item.familyKey).exerciseId).nama
    })
    .filter((n): n is string => !!n)
  return [...new Set(names)].slice(0, 4).join(' · ')
}
