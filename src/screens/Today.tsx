import { Check, ChevronDown, Flame, Info, Play, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

import { ExerciseDemo } from '../components/ExerciseDemo'
import { Btn, Card, IconBtn, Stat } from '../components/ui'
import { TimerSheet } from '../components/TimerSheet'
import { exerciseOf, type Exercise } from '../lib/exercises'
import { dayKey, fmtDateLong, fmtTarget, minutesUntil, type Item, type SessionDef } from '../lib/model'
import { cityOf, timesOf } from '../lib/prayer'
import { familyOf, sessionsOf, totalSets } from '../lib/program'
import { useNow, useStore } from '../lib/store'
import { exerciseOfItem, levelIndex, levelOf, setsDoneOn, streakOf } from '../lib/log'

export function Today() {
  const store = useStore()
  const today = dayKey()
  const sessions = sessionsOf(store.mode)
  const doneSet = useMemo(() => new Set(store.done[today] ?? []), [store.done, today])
  const [timer, setTimer] = useState<{ item: Item; label: string } | null>(null)
  // Gerakan berikutnya di sesi yang sama, supaya tidak perlu buka-tutup modal.
  const nextItem = useMemo(() => {
    if (!timer) return null
    const session = sessions.find((s) => s.blocks.some((b) => b.items.some((i) => i.key === timer.item.key)))
    const items = session?.blocks.flatMap((b) => b.items) ?? []
    const at = items.findIndex((i) => i.key === timer.item.key)
    return at >= 0 ? (items[at + 1] ?? null) : null
  }, [sessions, timer])
  const [tipsOpen, setTipsOpen] = useState(true)
  // Jam berjalan: sesi aktif dihitung ulang tiap menit, walau aplikasi dibuka lama.
  const now = useNow(60_000)
  const times = useMemo(() => timesOf(store.prayer, store.reminders), [store.prayer, store.reminders, now])

  // Sesi aktif = sesi salat terakhir yang jamnya sudah lewat. Jadi jam 18:42
  // masih Magrib, bukan Isya.
  const nextKey = useMemo(() => {
    if (store.mode !== 'salat') return 'penuh'
    const rows = sessions.map((s) => ({
      key: s.key,
      mins: minutesUntil(times[s.key] ?? s.waktu, now) ?? 0,
      done: s.blocks.flatMap((b) => b.items).every((i) => doneSet.has(i.key)),
    }))
    const passed = rows.filter((r) => r.mins <= 0).sort((a, b) => b.mins - a.mins)[0]
    if (passed) return passed.key
    return rows.sort((a, b) => a.mins - b.mins)[0]?.key ?? 'subuh'
  }, [sessions, store.mode, times, doneSet, now])

  // Sesi yang semua setnya sudah selesai tidak perlu dibuka lagi.
  const doneKeys = useMemo(
    () =>
      new Set(
        sessions.filter((s) => s.blocks.flatMap((b) => b.items).every((i) => doneSet.has(i.key))).map((s) => s.key),
      ),
    [sessions, doneSet],
  )

  // Sesi yang disorot: sesi jam ini kalau belum beres, kalau sudah beres
  // pindah ke sesi berikutnya yang belum selesai. Semua beres = tidak ada.
  const activeKey = useMemo<string | null>(() => {
    if (!doneKeys.has(nextKey)) return nextKey
    const order = sessions.map((s) => s.key)
    const from = order.indexOf(nextKey)
    for (let i = 1; i <= order.length; i += 1) {
      const key = order[(from + i) % order.length]
      if (!doneKeys.has(key)) return key
    }
    return null
  }, [doneKeys, nextKey, sessions])

  // Hanya satu kartu sesi yang terbuka. Awalnya sesi yang sedang disorot.
  const [openKey, setOpenKey] = useState<string | null>(() => activeKey)
  useEffect(() => {
    setOpenKey(activeKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.mode])

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pt-3">
      <div className="grid grid-cols-3 gap-2.5">
        <Stat label="Streak" value={`${streakOf(store.done)}h`} hint="hari berurutan" />
        <Stat label="Hari ini" value={`${setsDoneOn(store, today)}`} hint="set selesai" />
        <Stat label="Mode" value={store.mode === 'salat' ? 'Salat' : 'Penuh'} hint={store.mode === 'salat' ? '5 sesi singkat' : '3× seminggu'} />
      </div>

      {store.mode === 'salat' && (
        <p className="flex items-center gap-2 px-1 text-xs text-faint">
          <Sparkles className="size-3.5 text-volt" />
          {fmtDateLong(today)} · {store.prayer.auto ? `jam salat ${cityOf(store.prayer.cityId).nama}` : 'jam salat manual'}
        </p>
      )}

      {sessions.map((session) => (
        <SessionCard
          key={session.key}
          session={session}
          time={times[session.key] ?? session.waktu}
          doneSet={doneSet}
          active={session.key === activeKey}
          open={openKey === session.key}
          onToggle={() => setOpenKey((k) => (k === session.key ? null : session.key))}
          onPlay={(item) => setTimer({ item, label: session.judul })}
        />
      ))}

      {store.mode === 'penuh' && (
        <Card className="border-line/70 bg-shell/60">
          <p className="text-[0.9rem] font-semibold">Aturan sesi penuh</p>
          <ul className="mt-1.5 space-y-1 text-[0.85rem] text-muted">
            <li>· Lakukan 3× seminggu, misal Senin, Rabu, Jumat.</li>
            <li>· Hari lain istirahat atau jalan kaki 20–30 menit.</li>
            <li>· Naik level setelah 2 minggu, bukan menambah repetisi tanpa henti.</li>
            <li>· Pendinginan 2 menit: tarik napas lewat hidung, buang lewat mulut, perut mengembang.</li>
          </ul>
        </Card>
      )}

      <button type="button" onClick={() => setTipsOpen((v) => !v)} className="flex items-center justify-between rounded-2xl border border-line bg-paper px-4 py-3 text-left">
        <span className="flex items-center gap-2 text-[0.9rem] font-semibold">
          <Info className="size-4 text-volt" />
          Supaya abs benar-benar terlihat
        </span>
        <ChevronDown className={`size-4 text-faint transition ${tipsOpen ? 'rotate-180' : ''}`} />
      </button>
      {tipsOpen && (
        <Card className="-mt-2 bg-shell/60">
          <ul className="space-y-1.5 text-[0.85rem] text-muted">
            <li>· Lemak perut turun karena defisit kalori. Kamu sudah urus bagian ini.</li>
            <li>· Tugas latihan: bikin otot abs lebih tebal. Caranya naik level, bukan repetisi 100.</li>
            <li>· Otot tebal + lemak rendah = abs terlihat. Dua-duanya harus jalan.</li>
            <li>· Tidur 7–8 jam. Kurang tidur bikin perut terlihat lebih buncit.</li>
          </ul>
        </Card>
      )}

      {timer && (
        <TimerSheet
          key={timer.item.key}
          item={timer.item}
          level={levelOf(store, timer.item.familyKey)}
          next={nextItem ? { item: nextItem, level: levelOf(store, nextItem.familyKey) } : null}
          onNext={(item) => setTimer({ item, label: timer.label })}
          onClose={() => setTimer(null)}
          onFinish={() => store.toggleItem(timer.item.key)}
        />
      )}
    </div>
  )
}

function SessionCard({
  session,
  time,
  doneSet,
  active,
  open,
  onToggle,
  onPlay,
}: {
  session: SessionDef
  time: string
  doneSet: Set<string>
  active: boolean
  open: boolean
  onToggle: () => void
  onPlay: (item: Item) => void
}) {
  const store = useStore()
  const items = session.blocks.flatMap((b) => b.items)
  const doneCount = items.filter((i) => doneSet.has(i.key)).length
  const allDone = doneCount === items.length

  return (
    <Card className={active ? 'border-volt/40' : undefined}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <div className={`grid size-11 shrink-0 place-items-center rounded-2xl ${allDone ? 'bg-volt text-volt-ink' : 'bg-shell text-muted'}`}>
          {allDone ? <Check className="size-5" /> : <Flame className="size-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[1rem] font-bold">
            {session.judul}
            {active && <span className="rounded-full bg-volt/15 px-2 py-0.5 text-2xs font-bold text-volt">SEKARANG</span>}
          </p>
          <p className="truncate text-xs text-faint">
            {time} · {session.ringkas}
          </p>
        </div>
        <div className="text-right">
          <p className="tabular text-sm font-bold">
            {doneCount}/{items.length}
          </p>
          <p className="text-2xs text-faint">{totalSets(session)} set</p>
        </div>
        <ChevronDown className={`size-4 shrink-0 text-faint transition ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-3">
          {session.blocks.map((block) => (
            <div key={block.judul}>
              <p className="mb-1.5 px-1 text-2xs font-bold tracking-wide text-faint uppercase">{block.judul}</p>
              <ul className="flex flex-col gap-1.5">
                {block.items.map((item) => (
                  <ItemRow
                    key={item.key}
                    item={item}
                    done={doneSet.has(item.key)}
                    onPlay={() => onPlay(item)}
                  />
                ))}
              </ul>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <Btn
              variant={allDone ? 'dark' : 'primary'}
              size="sm"
              className="flex-1"
              icon={<Check className="size-4" />}
              onClick={() => store.setItems(items.map((i) => i.key), !allDone)}
            >
              {allDone ? 'Batalkan sesi' : 'Tandai sesi selesai'}
            </Btn>
          </div>
        </div>
      )}
      {!open && <p className="mt-2 text-xs text-faint">{exerciseSummary(items, store)}</p>}
    </Card>
  )
}

function exerciseSummary(items: Item[], store: ReturnType<typeof useStore>) {
  const names = items.map((i) => exerciseOfItem(store, i).nama)
  return [...new Set(names)].join(' · ')
}

function ItemRow({ item, done, onPlay }: { item: Item; done: boolean; onPlay: () => void }) {
  const store = useStore()
  const level = levelOf(store, item.familyKey)
  const family = familyOf(item.familyKey)
  const exercise: Exercise = exerciseOf(level.exerciseId)
  const lvl = levelIndex(store, item.familyKey) + 1

  return (
    <li className={`flex items-center gap-3 rounded-2xl border p-2 ${done ? 'border-volt/30 bg-volt-soft/40' : 'border-line bg-shell/50'}`}>
      <ExerciseDemo exerciseId={exercise.id} className="size-14 shrink-0" rounded="rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.9rem] font-semibold">{exercise.nama}</p>
        <p className="text-xs text-muted">
          {item.sets} set × {fmtTarget(level)} · <span className="text-faint">L{lvl} {family.judul}</span>
        </p>
      </div>
      <IconBtn onClick={onPlay} aria-label={`Mulai ${exercise.nama}`} className="text-volt">
        <Play className="size-5" />
      </IconBtn>
      <IconBtn
        onClick={() => store.toggleItem(item.key)}
        aria-label={done ? `Batalkan ${exercise.nama}` : `Selesaikan ${exercise.nama}`}
        className={done ? 'bg-volt text-volt-ink hover:bg-volt' : 'border border-line'}
      >
        <Check className="size-4.5" />
      </IconBtn>
    </li>
  )
}
