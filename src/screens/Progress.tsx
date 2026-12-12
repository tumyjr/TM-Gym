import { Download } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Bar, Btn, Card, Stat } from '../components/ui'
import { dayKey, fmtDateLong, weekdayShort, addDays } from '../lib/model'
import { downloadCsv, ITEM_INDEX, levelOf, setsDoneOn, streakOf, daysWithWork } from '../lib/log'
import { useStore } from '../lib/store'
import { exerciseOf } from '../lib/exercises'

export function Progress() {
  const store = useStore()
  const today = dayKey()
  const [toast, setToast] = useState<string | null>(null)

  const week = useMemo(() => daysWithWork(7), [])
  const weekSets = week.reduce((sum, d) => sum + setsDoneOn(store, d), 0)
  const maxSets = Math.max(1, ...week.map((d) => setsDoneOn(store, d)))

  const history = useMemo(() => {
    return Object.keys(store.done)
      .filter((d) => (store.done[d] ?? []).length > 0)
      .sort((a, b) => (a < b ? 1 : -1))
      .slice(0, 21)
  }, [store.done])

  const totalItems = Object.values(store.done).reduce((n, keys) => n + keys.length, 0)

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pt-3">
      <div className="grid grid-cols-3 gap-2.5">
        <Stat label="Streak" value={`${streakOf(store.done)}h`} />
        <Stat label="Set / minggu" value={weekSets} hint="7 hari terakhir" />
        <Stat label="Total gerakan" value={totalItems} hint="gerakan selesai" />
      </div>

      <Card>
        <div className="flex items-baseline justify-between">
          <h2 className="text-[0.95rem] font-bold">Set per hari</h2>
          <span className="text-2xs text-faint">7 hari terakhir</span>
        </div>
        <div className="mt-3 flex items-end gap-1.5">
          {week.map((d) => (
            <Bar key={d} value={setsDoneOn(store, d)} max={maxSets} label={weekdayShort(d)} active={d === today} />
          ))}
        </div>
        <p className="mt-3 text-xs text-faint">
          Hari ini {setsDoneOn(store, today)} set. Target Mode Salat sekitar 12–14 set per hari.
        </p>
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
              setToast('File CSV dibuat. Cek folder Download.')
              window.setTimeout(() => setToast(null), 3000)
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
          Data disimpan di HP ini saja. Kalau aplikasi dihapus, riwayat ikut hilang. Ekspor CSV untuk arsip.
        </p>
      </Card>

      {toast && <p className="rounded-xl bg-volt px-4 py-2.5 text-center text-sm font-semibold text-volt-ink">{toast}</p>}

      <p className="pb-2 text-center text-2xs text-faint">Mulai {fmtDateLong(addDays(today, 0))} · TM-Gym v1</p>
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
