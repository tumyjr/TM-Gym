import { Minus, Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { useState } from 'react'

import { Btn, Card, Chip } from '../components/ui'
import { exerciseOf } from '../lib/exercises'
import { dayKey, fmtTarget, type Mode } from '../lib/model'
import { FAMILIES, sessionsOf } from '../lib/program'
import { useStore } from '../lib/store'

export function Settings() {
  const store = useStore()
  const [confirmReset, setConfirmReset] = useState(false)
  const families = Object.values(FAMILIES)
  const sessions = sessionsOf(store.mode)
  const daysAtLevel = (key: string) => Math.floor((Date.now() - (store.levelSince[key] ?? Date.now())) / 86_400_000)

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pt-3 pb-4">
      <Card>
        <h2 className="text-[0.95rem] font-bold">Program</h2>
        <p className="mt-0.5 text-xs text-faint">Pilih sesi singkat setelah salat, atau satu sesi penuh di rumah.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(
            [
              { id: 'salat', label: 'Setelah Salat', desc: '5 sesi × 3–5 menit' },
              { id: 'penuh', label: 'Sesi Penuh', desc: '25–30 menit, 3×/minggu' },
            ] as { id: Mode; label: string; desc: string }[]
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => store.setMode(o.id)}
              aria-pressed={store.mode === o.id}
              className={`rounded-2xl border p-3 text-left transition ${
                store.mode === o.id ? 'border-volt bg-volt-soft/50' : 'border-line bg-shell/50 hover:border-line-strong'
              }`}
            >
              <p className="text-[0.9rem] font-bold">{o.label}</p>
              <p className="mt-0.5 text-2xs text-faint">{o.desc}</p>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-[0.95rem] font-bold">Level gerakan</h2>
        <p className="mt-0.5 text-xs text-faint">Naik satu level setelah 2 minggu nyaman. Jangan tambah repetisi tanpa henti.</p>
        <ul className="mt-3 flex flex-col gap-2.5">
          {families.map((fam) => {
            const idx = store.levels[fam.key] ?? 0
            const level = fam.levels[Math.min(idx, fam.levels.length - 1)]
            const ex = exerciseOf(level.exerciseId)
            const days = daysAtLevel(fam.key)
            return (
              <li key={fam.key} className="rounded-2xl border border-line bg-shell/40 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[0.88rem] font-semibold">
                      {fam.judul} <span className="text-faint">· L{idx + 1}</span>
                    </p>
                    <p className="truncate text-xs text-muted">
                      {ex.nama} · {fmtTarget(level)}
                    </p>
                    <p className="mt-0.5 text-2xs text-faint">
                      {level.note}
                      {idx < fam.levels.length - 1 && days >= 14 ? ' · siap naik level' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Chip
                      onClick={() => store.setLevel(fam.key, Math.max(0, idx - 1))}
                      className="size-9 justify-center px-0"
                      aria-label={`Turunkan level ${fam.judul}`}
                    >
                      <Minus className="size-4" />
                    </Chip>
                    <Chip
                      onClick={() => store.setLevel(fam.key, Math.min(fam.levels.length - 1, idx + 1))}
                      className="size-9 justify-center px-0"
                      aria-label={`Naikkan level ${fam.judul}`}
                    >
                      <Plus className="size-4" />
                    </Chip>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </Card>

      <Card>
        <h2 className="text-[0.95rem] font-bold">Pengingat</h2>
        <p className="mt-0.5 text-xs text-faint">
          Jam ini hanya penanda di app. Notifikasi hanya muncul saat app terbuka, karena jam salat tiap kota berbeda.
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {sessions.map((s) => (
            <li key={s.key} className="flex items-center justify-between gap-3">
              <span className="text-[0.88rem]">{s.judul}</span>
              <input
                type="time"
                value={store.reminders[s.key] ?? s.waktu}
                onChange={(e) => store.setReminder(s.key, e.target.value)}
                className="tabular rounded-xl border border-line bg-shell px-3 py-1.5 text-sm text-ink"
              />
            </li>
          ))}
          {store.mode === 'salat' && (
            <li className="flex items-center justify-between gap-3">
              <span className="text-[0.88rem]">Sesi penuh</span>
              <input
                type="time"
                value={store.reminders.penuh ?? '17:00'}
                onChange={(e) => store.setReminder('penuh', e.target.value)}
                className="tabular rounded-xl border border-line bg-shell px-3 py-1.5 text-sm text-ink"
              />
            </li>
          )}
        </ul>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[0.95rem] font-bold">Bunyi & getar</p>
            <p className="text-xs text-faint">Bunyi saat set selesai dan istirahat habis.</p>
          </div>
          <Btn
            variant="dark"
            size="sm"
            icon={store.sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
            onClick={() => store.setSound(!store.sound)}
          >
            {store.sound ? 'Aktif' : 'Mati'}
          </Btn>
        </div>
      </Card>

      <Card>
        <h2 className="text-[0.95rem] font-bold">Data</h2>
        <p className="mt-0.5 text-xs text-faint">
          Total {Object.values(store.done).reduce((n, k) => n + k.length, 0)} gerakan tercatat sejak {new Date(store.installedAt).toLocaleDateString('id-ID')}.
        </p>
        <div className="mt-3">
          {confirmReset ? (
            <div className="flex gap-2">
              <Btn
                variant="danger"
                size="sm"
                className="flex-1"
                onClick={() => {
                  store.resetAll()
                  setConfirmReset(false)
                }}
              >
                Ya, hapus semua
              </Btn>
              <Btn variant="dark" size="sm" className="flex-1" onClick={() => setConfirmReset(false)}>
                Batal
              </Btn>
            </div>
          ) : (
            <Btn variant="dark" size="sm" icon={<RotateCcw className="size-4" />} onClick={() => setConfirmReset(true)}>
              Reset data & level
            </Btn>
          )}
        </div>
      </Card>

      <p className="px-1 pb-2 text-2xs leading-relaxed text-faint">
        Demo gerakan: RepDB free exercise dataset (repdb.co). Aplikasi ini alat bantu latihan, bukan saran medis. Kalau ada nyeri
        punggung atau cedera, konsultasi dulu ke tenaga kesehatan.
      </p>
      <p className="pb-2 text-center text-2xs text-faint">
        {dayKey()} · TM-Gym v1 · dibuat untuk latihan di rumah
      </p>
    </div>
  )
}
