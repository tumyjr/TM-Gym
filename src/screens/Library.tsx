import { Search, Video, X } from 'lucide-react'
import { useState } from 'react'

import { ExerciseDemo } from '../components/ExerciseDemo'
import { ExerciseVideo } from '../components/ExerciseVideo'
import { Btn, Chip, Sheet } from '../components/ui'
import { EXERCISES, exerciseOf } from '../lib/exercises'
import type { Exercise } from '../lib/exercises'

const POLA = ['Semua', 'Anti-ekstensi', 'Lateral', 'Fleksi', 'Rotasi', 'Anti-rotasi', 'Pinggul', 'Mobilitas', 'Tubuh atas', 'Tubuh bawah']

export function Library() {
  const [filter, setFilter] = useState('Semua')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const needle = q.trim().toLowerCase()
  const list = Object.keys(EXERCISES)
    .map((id) => exerciseOf(id))
    .filter((ex) => filter === 'Semua' || ex.pola === filter)
    .filter((ex) => needle === '' || ex.nama.toLowerCase().includes(needle) || ex.en.toLowerCase().includes(needle))

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pt-3">
      <p className="text-xs text-faint">Semua gerakan punya demo bergerak, cue form, dan kesalahan yang harus dihindari.</p>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari gerakan, misal plank"
          aria-label="Cari gerakan"
          className="h-11 w-full rounded-2xl border border-line bg-paper pr-10 pl-10 text-[0.9rem] text-ink placeholder:text-faint focus:border-volt/60 focus:outline-none"
        />
        {q !== '' && (
          <button
            type="button"
            onClick={() => setQ('')}
            aria-label="Hapus pencarian"
            className="absolute top-1/2 right-2 inline-grid size-8 -translate-y-1/2 place-items-center rounded-full text-faint"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {POLA.map((p) => (
          <Chip key={p} active={filter === p} onClick={() => setFilter(p)} className="shrink-0">
            {p}
          </Chip>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {list.map((ex) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => setOpenId(ex.id)}
            className="flex flex-col gap-2 rounded-2xl border border-line bg-paper p-2.5 text-left transition active:scale-[0.98] hover:border-line-strong"
          >
            <ExerciseDemo exerciseId={ex.id} className="aspect-square w-full" rounded="rounded-xl" />
            <div>
              <p className="text-[0.85rem] leading-tight font-semibold">{ex.nama}</p>
              <p className="mt-0.5 text-2xs text-faint">
                {ex.pola} · {ex.alat}
              </p>
            </div>
          </button>
        ))}
      </div>

      {list.length === 0 && (
        <div className="rounded-2xl border border-line bg-paper px-4 py-6 text-center">
          <p className="text-sm font-semibold">Tidak ada gerakan yang cocok</p>
          <p className="mt-1 text-xs text-faint">Coba kata lain, atau hapus pencarian.</p>
          <Btn
            variant="dark"
            size="sm"
            className="mt-3"
            onClick={() => {
              setQ('')
              setFilter('Semua')
            }}
          >
            Hapus pencarian
          </Btn>
        </div>
      )}

      <Sheet open={!!openId} title={openId ? EXERCISES[openId].nama : ''} onClose={() => setOpenId(null)}>
        {openId && <ExerciseDetail ex={exerciseOf(openId)} />}
      </Sheet>
    </div>
  )
}

function ExerciseDetail({ ex }: { ex: Exercise }) {
  const [watch, setWatch] = useState(false)

  return (
    <div className="flex flex-col gap-4 pb-2">
      {watch ? (
        <ExerciseVideo exerciseId={ex.id} />
      ) : (
        <ExerciseDemo exerciseId={ex.id} className="mx-auto aspect-square w-full max-w-[300px]" rounded="rounded-3xl" />
      )}
      <p className="text-center text-xs text-faint">
        {ex.pola} · {ex.alat} · {ex.en}
      </p>

      <section>
        <h3 className="text-2xs font-bold tracking-wide text-volt uppercase">Cue form</h3>
        <ol className="mt-1.5 space-y-1.5 text-[0.9rem] text-muted">
          {ex.cue.map((c, i) => (
            <li key={c} className="flex gap-2">
              <span className="tabular text-volt">{i + 1}.</span>
              {c}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className="text-2xs font-bold tracking-wide text-danger uppercase">Sering salah</h3>
        <ul className="mt-1.5 space-y-1.5 text-[0.9rem] text-muted">
          {ex.salah.map((c) => (
            <li key={c} className="flex gap-2">
              <span className="text-danger">×</span>
              {c}
            </li>
          ))}
        </ul>
      </section>

      <Btn variant="dark" size="md" icon={<Video className="size-4" />} className="w-full" onClick={() => setWatch((v) => !v)}>
        {watch ? 'Sembunyikan video' : 'Putar contoh video'}
      </Btn>

      <p className="text-2xs leading-relaxed text-faint">
        Gambar demo dari RepDB (repdb.co), dipakai sesuai lisensi datanya. Bukan pengganti arahan pelatih. Hentikan gerakan kalau terasa
        nyeri tajam.
      </p>
    </div>
  )
}
