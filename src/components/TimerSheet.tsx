import { Minimize2, Pause, Play, SkipForward, Video } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useBackHandler } from '../lib/back'
import { exerciseOf } from '../lib/exercises'
import { tap } from '../lib/haptic'
import { keepAwake } from '../lib/keepAwake'
import { fmtClock, fmtTarget, type Item, type Level } from '../lib/model'
import { lockScroll, unlockScroll } from '../lib/scrollLock'
import { familyOf } from '../lib/program'
import { useStore } from '../lib/store'
import { Btn, ProgressBar, Sheet } from './ui'
import { ExerciseFigure } from './ExerciseFigure'
import { ExerciseVideo } from './ExerciseVideo'

let audio: AudioContext | null = null

/** [start ms, frequency Hz][] per cue, plus a vibration pattern. */
const CUES = {
  'set-done': { notes: [[0, 660], [130, 740], [260, 880]] as [number, number][], vibrate: [140] },
  'rest-done': { notes: [[0, 990], [190, 990]] as [number, number][], vibrate: [60, 80, 60] },
  count: { notes: [[0, 780]] as [number, number][], vibrate: [45] },
}

function cue(on: boolean, kind: keyof typeof CUES) {
  if (!on) return
  const { notes, vibrate } = CUES[kind]
  try {
    audio = audio ?? new AudioContext()
    const ctx = audio
    // Android WebView starts the context asleep; resume on the first tap.
    if (ctx.state === 'suspended') void ctx.resume()
    for (const [delay, freq] of notes) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq
      gain.gain.value = 0.0001
      osc.connect(gain).connect(ctx.destination)
      const t = ctx.currentTime + delay / 1000
      gain.gain.exponentialRampToValueAtTime(0.45, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
      osc.start(t)
      osc.stop(t + 0.4)
    }
  } catch {
    /* audio blocked */
  }
  navigator.vibrate?.(vibrate)
}

type Phase = 'idle' | 'countin' | 'work' | 'rest' | 'done'

/** 3 beeps before the movement starts, so you know when to go. */
const COUNTIN_MS = 3000

export function TimerSheet({
  item,
  level,
  next,
  startSet = 0,
  onSetProgress,
  onClose,
  onFinish,
  onNext,
}: {
  item: Item
  level: Level
  /** Next movement in the same session, if any. */
  next?: { item: Item; level: Level } | null
  /** Set to start from, when this movement was left unfinished today. */
  startSet?: number
  onSetProgress?: (setIdx: number) => void
  onClose: () => void
  onFinish: () => void
  onNext?: (item: Item) => void
}) {
  const { sound, rest } = useStore()
  const restMs = Math.max(5, rest) * 1000
  const family = familyOf(item.familyKey)
  const exercise = exerciseOf(level.exerciseId)
  const timed = level.unit === 'detik'

  // Repetition moves need no timer at all: you count, then tap "Set selesai".
  const [setIdx, setSetIdx] = useState(() => Math.min(Math.max(0, startSet), Math.max(0, item.sets - 1)))
  const resumed = startSet > 0
  const [phase, setPhase] = useState<Phase>(timed ? 'idle' : 'work')
  const [running, setRunning] = useState(false)
  const [remaining, setRemaining] = useState(timed ? level.target * 1000 : 0)
  const [video, setVideo] = useState(false)
  // Full-screen view while a set runs, so the tab bar and page stay out of the way.
  const [compact, setCompact] = useState(false)
  const finished = useRef(false)
  const lastTick = useRef(0)
  /** Clock time when the countdown reaches zero. Null when nothing runs. */
  const deadline = useRef<number | null>(null)

  // Remember the set in progress, so a closed app does not lose the place.
  // During a rest the next set is the one still to do.
  useEffect(() => {
    // A finished movement needs no resume point.
    if (phase === 'done') return
    onSetProgress?.(Math.min(item.sets - 1, setIdx + (phase === 'rest' ? 1 : 0)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setIdx, phase, item.sets])

  // A 30–60 second rest is longer than the screen timeout, so stay awake.
  useEffect(() => {
    keepAwake(true)
    return () => keepAwake(false)
  }, [])

  // Back closes the timer and goes back to the dashboard, not out of the app.
  useBackHandler(() => {
    onClose()
    return true
  })

  // The count-in, the hold countdown and the rest countdown move on their own.
  const counting = phase === 'countin' || phase === 'rest' || (phase === 'work' && timed && running)

  // The time left comes from a clock target, not from counting ticks. Android
  // slows intervals down in the background, so ticks alone would drift.
  useEffect(() => {
    if (!counting) return
    const tick = () => {
      const target = deadline.current
      if (target == null) return
      setRemaining(Math.max(0, target - Date.now()))
    }
    tick()
    const id = window.setInterval(tick, 200)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [counting])

  const startCountdown = (ms: number) => {
    deadline.current = Date.now() + ms
    setRemaining(ms)
  }

  const advance = () => {
    // A short buzz tells you the set ended, even with the sound switched off.
    tap(18)
    if (phase === 'work') {
      if (setIdx + 1 >= item.sets) {
        deadline.current = null
        setPhase('done')
        setRunning(false)
        setCompact(false)
        cue(sound, 'set-done')
        if (!finished.current) {
          finished.current = true
          onFinish()
        }
        return
      }
      setPhase('rest')
      startCountdown(restMs)
      cue(sound, 'set-done')
      return
    }
    if (phase === 'rest') {
      setSetIdx((i) => i + 1)
      lastTick.current = 0
      if (timed) {
        setPhase('countin')
        setRunning(true)
        startCountdown(COUNTIN_MS)
        cue(sound, 'count')
      } else {
        setPhase('work')
        setRunning(false)
        deadline.current = null
        setRemaining(0)
        cue(sound, 'rest-done')
      }
    }
  }

  // Count-in ends: the work timer starts with a clear two-note tone.
  useEffect(() => {
    if (phase !== 'countin' || remaining > 0) return
    setPhase('work')
    startCountdown(timed ? level.target * 1000 : 0)
    cue(sound, 'rest-done')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, remaining, timed, level.target, sound])

  useEffect(() => {
    if (phase === 'countin' || !counting || remaining > 0) return
    advance()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, counting, phase])

  // Beeps on the last 3 seconds: before the count-in ends, before the hold
  // ends, and before the rest ends.
  useEffect(() => {
    const live = phase === 'rest' || phase === 'countin' || (phase === 'work' && timed && running)
    if (!live) {
      lastTick.current = 0
      return
    }
    const sec = Math.ceil(remaining / 1000)
    if (sec > 3 || sec <= 0) {
      lastTick.current = 0
      return
    }
    if (sec !== lastTick.current) {
      lastTick.current = sec
      cue(sound, 'count')
    }
  }, [remaining, phase, sound, timed, running])

  const start = () => {
    setPhase('countin')
    setRunning(true)
    lastTick.current = 0
    startCountdown(COUNTIN_MS)
  }

  const cancelCountin = () => {
    setRunning(false)
    setPhase(timed ? 'idle' : 'work')
    deadline.current = null
    setRemaining(timed ? level.target * 1000 : 0)
    lastTick.current = 0
  }

  const totalMs =
    phase === 'countin' ? COUNTIN_MS : phase === 'rest' ? restMs : timed && phase !== 'idle' ? level.target * 1000 : 0
  const progress = totalMs > 0 ? Math.min(1, Math.max(0, 1 - remaining / totalMs)) : 0
  const big =
    phase === 'countin'
      ? `${Math.max(1, Math.ceil(remaining / 1000))}`
      : phase === 'rest'
        ? fmtClock(remaining)
        : timed
          ? fmtClock(remaining)
          : `${level.target}`
  const nextExercise = next ? exerciseOf(next.level.exerciseId) : null
  const phaseLabel =
    phase === 'countin' ? 'Bersiap' : phase === 'rest' ? 'Istirahat' : phase === 'done' ? 'Selesai' : `${family.judul} · level ${levelIndex(level, family.key) + 1}`
  const subLabel =
    phase === 'countin'
      ? `Mulai dalam ${Math.max(1, Math.ceil(remaining / 1000))} detik`
      : phase === 'rest'
        ? `Istirahat ${rest} detik · set berikutnya ${Math.min(setIdx + 2, item.sets)} dari ${item.sets}`
        : `Set ${Math.min(setIdx + 1, item.sets)} dari ${item.sets} · target ${fmtTarget(level)}`
  const unit = phase === 'countin' || phase === 'rest' ? '' : timed ? 'detik' : level.perSide ? 'rep/sisi' : 'rep'

  // Focus view: full screen while a set or rest is running.
  const focus = counting && !compact
  const bigBtn = focus ? 'h-16 text-[1.05rem]' : undefined

  // The focus view replaces the sheet, so lock the page from here too.
  useEffect(() => {
    if (!focus) return
    lockScroll()
    return unlockScroll
  }, [focus])

  const controls = (
    <>
      {phase === 'done' ? (
        <>
          {next && onNext && (
            <Btn size="lg" className={bigBtn} onClick={() => onNext(next.item)}>
              Gerakan berikutnya
            </Btn>
          )}
          <Btn size="lg" variant={next ? 'dark' : 'primary'} className={bigBtn} onClick={onClose}>
            Tutup
          </Btn>
          {next && nextExercise && (
            <p className="text-center text-xs text-faint">
              Berikutnya: {nextExercise.nama} · {next.item.sets} set
            </p>
          )}
        </>
      ) : phase === 'countin' ? (
        <>
          <Btn size="lg" className={bigBtn} icon={<Play className="size-5" />} onClick={() => setRemaining(0)}>
            Mulai sekarang
          </Btn>
          <Btn variant="ghost" onClick={cancelCountin} className="text-faint">
            Batal
          </Btn>
        </>
      ) : phase === 'rest' ? (
        <>
          <Btn size="lg" className={bigBtn} icon={<Play className="size-5" />} onClick={advance}>
            Lanjut sekarang
          </Btn>
          <p className="text-center text-xs text-faint">Istirahat bisa diatur di Setelan.</p>
        </>
      ) : !timed ? (
        <>
          <Btn size="lg" className={bigBtn} onClick={advance}>
            {setIdx + 1 >= item.sets ? 'Selesai' : 'Set selesai'}
          </Btn>
          <p className="text-center text-xs text-faint">Hitung sendiri repetisinya, lalu tap setelah set selesai.</p>
        </>
      ) : (
        <>
          <Btn
            size="lg"
            className={bigBtn}
            icon={running ? <Pause className="size-5" /> : <Play className="size-5" />}
            onClick={() => (running ? setRunning(false) : start())}
          >
            {running ? 'Jeda' : phase === 'idle' ? 'Mulai' : 'Hitung 3-2-1'}
          </Btn>
          <Btn variant="ghost" icon={<SkipForward className="size-4" />} onClick={advance} className="text-faint">
            Lewati set ini
          </Btn>
        </>
      )}
    </>
  )

  if (focus) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col bg-page"
        style={{
          paddingTop: 'calc(var(--inset-top, 0px) + 10px)',
          paddingBottom: 'calc(var(--inset-bottom, 0px) + 12px)',
        }}
      >
        <div className="mx-auto flex min-h-0 w-full flex-1 flex-col gap-4 px-5">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm font-semibold text-muted">{exercise.nama}</p>
            <button
              type="button"
              onClick={() => setCompact(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-shell px-3 py-1.5 text-2xs font-bold text-muted"
            >
              <Minimize2 className="size-3.5" />
              Perkecil
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 text-center">
            <p className="text-xs font-semibold tracking-wide text-volt uppercase">{phaseLabel}</p>
            <p className="tabular text-[clamp(4.5rem,26vw,8rem)] leading-none font-black">{big}</p>
            {unit && <p className="text-base font-semibold text-faint">{unit}</p>}
            <p className="mt-1 text-sm text-muted">{subLabel}</p>
          </div>

          <ProgressBar value={progress * 100} max={100} className="h-2" />
          <div className="flex flex-col gap-2">{controls}</div>
        </div>
      </div>
    )
  }

  return (
    <Sheet open title={exercise.nama} onClose={onClose}>
      <div className="flex flex-col gap-5">
        {video ? <ExerciseVideo exerciseId={level.exerciseId} /> : <ExerciseFigure exercise={exercise} />}

        {resumed && phase !== 'done' && (
          <p className="-mt-2 text-center text-2xs font-semibold text-volt">
            Lanjut set {Math.min(setIdx + 1, item.sets)} dari {item.sets}
          </p>
        )}

        <Btn variant="dark" size="sm" icon={<Video className="size-4" />} onClick={() => setVideo((v) => !v)}>
          {video ? 'Sembunyikan video' : 'Contoh video'}
        </Btn>

        <div className="text-center">
          <p className="text-2xs font-semibold tracking-wide text-volt uppercase">{phaseLabel}</p>
          <p className="tabular mt-1 text-[3.4rem] leading-none font-black">
            {phase === 'done' ? '✓' : big}
            {phase !== 'done' && unit && <span className="ml-1 text-base font-semibold text-faint">{unit}</span>}
          </p>
          <p className="mt-1 text-sm text-muted">{subLabel}</p>
        </div>

        <ProgressBar value={progress * 100} max={100} />

        <div className="flex flex-col gap-2">{controls}</div>

        <div className="rounded-2xl border border-line bg-paper p-3.5">
          <p className="text-2xs font-semibold tracking-wide text-faint uppercase">Cue form</p>
          <ul className="mt-1.5 space-y-1 text-[0.85rem] text-muted">
            {exercise.cue.map((c) => (
              <li key={c} className="flex gap-2">
                <span className="text-volt">·</span>
                {c}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-3.5">
          <p className="text-2xs font-semibold tracking-wide text-danger uppercase">Sering salah</p>
          <ul className="mt-1.5 space-y-1 text-[0.85rem] text-muted">
            {exercise.salah.map((c) => (
              <li key={c} className="flex gap-2">
                <span className="text-danger">×</span>
                {c}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-paper p-3.5">
          <p className="text-2xs font-semibold tracking-wide text-faint uppercase">Fungsi latihan</p>
          <p className="mt-1.5 text-[0.9rem] font-semibold text-ink">
            {family.judul} · {family.fokus}
          </p>
          <p className="mt-1 text-[0.85rem] text-muted">{level.note}</p>
        </div>
      </div>
    </Sheet>
  )
}

function levelIndex(level: Level, familyKey: string) {
  const fam = familyOf(familyKey)
  return Math.max(0, fam.levels.findIndex((l) => l === level))
}
