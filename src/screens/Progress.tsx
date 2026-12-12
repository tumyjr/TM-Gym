import { Download, Upload } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'

import { Bar, Btn, Card, Sheet, Stat } from '../components/ui'
import { downloadJson, parseBackup } from '../lib/backup'
import { dayKey, fmtDateLong, fmtDateShort, weekdayShort, addDays } from '../lib/model'
import { downloadCsv, ITEM_INDEX, levelIndex, levelOf, setsDoneOn, streakOf, daysWithWork } from '../lib/log'
import { useStore } from '../lib/store'
import { exerciseOf } from '../lib/exercises'
import { familyOf, sessionsOf } from '../lib/program'
import { tap } from '../lib/haptic'

/** Sets per day that the chart treats as a full day. */
const TARGET = 12
/** Most rows shown; each row is one week of 7 days. */
const HEAT_WEEKS = 5
const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export function Progress() {
  const store = useStore()
  const today = dayKey()
  const [toast, setToast] = useState<string | null>(null)
  const [detail, setDetail] = useState<string | null>(null)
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
            const tone = `aspect-square rounded-[7px] ${heatTone(sets)} ${d === today ? 'ring-1 ring-volt' : ''}`
            if (empty) {
              return (
                <div
                  key={d}
                  title={`${fmtDateShort(d)} · belum`}
                  className="aspect-square rounded-[7px] border border-dashed border-line/60"
                />
              )
            }
            // A day with work can be tapped for the list of that day.
            return sets > 0 ? (
              <button
                key={d}
                type="button"
                title={`${fmtDateShort(d)} · ${sets} set`}
                aria-label={`Lihat latihan ${fmtDateLong(d)}`}
                onClick={() => setDetail(d)}
                className={`${tone} active:scale-95`}
              />
            ) : (
              <div key={d} title={`${fmtDateShort(d)} · ${sets} set`} className={tone} />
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

      <WaistCard />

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
              <li key={d}>
                <button
                  type="button"
                  onClick={() => setDetail(d)}
                  className="w-full py-2.5 text-left active:opacity-70"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[0.9rem] font-semibold">{fmtDateLong(d)}</p>
                    <p className="tabular text-xs font-bold text-volt">{setsDoneOn(store, d)} set</p>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-faint">{namesFor(store, d)}</p>
                </button>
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

      <Sheet open={!!detail} title={detail ? fmtDateLong(detail) : ''} onClose={() => setDetail(null)}>
        {detail && <DayDetail day={detail} />}
      </Sheet>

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

/** One waist note a week: the number that tells whether the fat is going down. */
function WaistCard() {
  const store = useStore()
  const days = Object.keys(store.waist).sort()
  const values = days.map((d) => store.waist[d])
  const last = values.at(-1)
  const first = values[0]
  const [draft, setDraft] = useState(() => (last != null ? String(last).replace('.', ',') : ''))
  const [note, setNote] = useState<string | null>(null)

  const save = () => {
    const cm = Number(draft.replace(',', '.'))
    if (!Number.isFinite(cm) || cm < 40 || cm > 200) {
      setNote('Isi angka 40–200 cm.')
      return
    }
    store.setWaist(Math.round(cm * 10) / 10)
    tap(14)
    setNote('Tersimpan untuk hari ini.')
    window.setTimeout(() => setNote(null), 2600)
  }

  const delta = last != null && first != null ? Math.round((last - first) * 10) / 10 : 0
  const deltaText =
    last == null || first == null || days.length < 2
      ? null
      : delta === 0
        ? 'Sama dengan catatan pertama.'
        : delta < 0
          ? `Turun ${String(Math.abs(delta)).replace('.', ',')} cm sejak ${fmtDateShort(days[0])}.`
          : `Naik ${String(delta).replace('.', ',')} cm sejak ${fmtDateShort(days[0])}.`

  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <h2 className="text-[0.95rem] font-bold">Lingkar perut</h2>
        <span className="text-2xs text-faint">1× seminggu cukup</span>
      </div>

      {last != null ? (
        <div className="mt-2 flex items-baseline gap-2">
          <p className="tabular text-3xl font-black">{String(last).replace('.', ',')}</p>
          <p className="text-sm font-semibold text-faint">cm</p>
          <p className="ml-auto text-2xs text-faint">terakhir {fmtDateShort(days[days.length - 1])}</p>
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted">Belum ada catatan. Ukur sekali, lalu isi di bawah.</p>
      )}

      <Sparkline values={values} />
      {deltaText && <p className="mt-1 text-xs text-muted">{deltaText}</p>}

      <div className="mt-3 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          inputMode="decimal"
          placeholder="misal 86,5"
          aria-label="Lingkar perut dalam cm"
          className="w-full min-w-0 flex-1 rounded-xl border border-line bg-shell px-3 py-2 text-sm text-ink"
        />
        <Btn size="sm" onClick={save}>
          Simpan
        </Btn>
      </div>
      {note && <p className="mt-2 text-2xs font-semibold text-volt">{note}</p>}

      {days.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {days
            .slice(-6)
            .reverse()
            .map((d) => (
              <li key={d} className="rounded-lg border border-line bg-shell/60 px-2 py-1 text-2xs text-muted">
                {fmtDateShort(d)} · {String(store.waist[d]).replace('.', ',')} cm
              </li>
            ))}
        </ul>
      )}

      <p className="mt-3 text-2xs leading-relaxed text-faint">
        Ukur pagi, sebelum makan, tepat di atas pusar. Turun 0,5–1 cm per minggu sudah bagus.
      </p>
    </Card>
  )
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length === 0) return null
  const w = 100
  const h = 28
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = Math.max(0.5, max - min)
  const x = (i: number) => (values.length === 1 ? w / 2 : (i / (values.length - 1)) * w)
  const y = (v: number) => h - ((v - min) / span) * (h - 6) - 3
  const points = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const pair = values.length === 1 ? `${points} ${points}` : points
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="mt-2 h-10 w-full" aria-hidden>
      <polyline
        points={pair}
        fill="none"
        className="stroke-volt"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** What was done on one day: sessions, movements and sets. */
function DayDetail({ day }: { day: string }) {
  const store = useStore()
  const keys = store.done[day] ?? []
  const groups = new Map<string, string[]>()
  for (const key of keys) {
    const meta = ITEM_INDEX[key]
    if (!meta) continue
    groups.set(meta.sessionKey, [...(groups.get(meta.sessionKey) ?? []), key])
  }
  const titleOf = (key: string) => [...sessionsOf('salat'), ...sessionsOf('penuh')].find((s) => s.key === key)?.judul ?? key

  return (
    <div className="flex flex-col gap-4 pb-2">
      <p className="text-sm text-muted">
        {setsDoneOn(store, day)} set dari {keys.length} gerakan.
      </p>

      {groups.size === 0 ? (
        <p className="text-sm text-faint">Tidak ada gerakan yang tercatat hari itu.</p>
      ) : (
        [...groups].map(([sessionKey, list]) => (
          <section key={sessionKey}>
            <h3 className="text-2xs font-bold tracking-wide text-volt uppercase">{titleOf(sessionKey)}</h3>
            <ul className="mt-1.5 divide-y divide-line">
              {list.map((key) => {
                const meta = ITEM_INDEX[key]
                if (!meta) return null
                const family = familyOf(meta.item.familyKey)
                const lvl = levelIndex(store, meta.item.familyKey) + 1
                return (
                  <li key={key} className="flex items-baseline justify-between gap-2 py-1.5">
                    <span className="min-w-0 truncate text-[0.9rem]">{exerciseOf(levelOf(store, meta.item.familyKey).exerciseId).nama}</span>
                    <span className="tabular shrink-0 text-xs text-faint">
                      {meta.item.sets} set · L{lvl} {family.judul}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        ))
      )}

      <p className="text-2xs leading-relaxed text-faint">Level yang tampil adalah level sekarang, bukan level saat hari itu.</p>
    </div>
  )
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
