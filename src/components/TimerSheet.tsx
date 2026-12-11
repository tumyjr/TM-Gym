import { Pause, Play, SkipForward } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { useBackHandler } from '../lib/back'
import { exerciseOf } from '../lib/exercises'
import { fmtClock, fmtTarget, type Item, type Level } from '../lib/model'
import { familyOf } from '../lib/program'
import { useStore } from '../lib/store'
import { Btn, Sheet } from './ui'
import { ExerciseDemo } from './ExerciseDemo'

const REST_MS = 30_000

let audio: AudioContext | null = null
function beep(on: boolean, high = false) {
  if (!on) return
  try {
    audio = audio ?? new AudioContext()
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'sine'
    osc.frequency.value = high ? 880 : 620
    gain.gain.value = 0.0001
    osc.connect(gain).connect(audio.destination)
    const t = audio.currentTime
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28)
    osc.start(t)
    osc.stop(t + 0.3)
  } catch {
    /* audio blocked */
  }
  navigator.vibrate?.(high ? [80] : [40])
}

type Phase = 'idle' | 'work' | 'rest' | 'done'

export function TimerSheet({
  item,
  level,
  onClose,
  onFinish,
}: {
  item: Item
  level: Level
  onClose: () => void
  onFinish: () => void
}) {
  const { sound } = useStore()
  const family = familyOf(item.familyKey)
  const exercise = exerciseOf(level.exerciseId)
  const timed = level.unit === 'detik'

  const [setIdx, setSetIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [running, setRunning] = useState(false)
  const [remaining, setRemaining] = useState(timed ? level.target * 1000 : 0)
  const finished = useRef(false)

  // Back closes the timer and goes back to the dashboard, not out of the app.
  useBackHandler(() => {
    onClose()
    return true
  })

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setRemaining((r) => Math.max(0, r - 200)), 200)
    return () => window.clearInterval(id)
  }, [running])

  const advance = () => {
    if (phase === 'work') {
      if (setIdx + 1 >= item.sets) {
        setPhase('done')
        setRunning(false)
        beep(sound, true)
        if (!finished.current) {
          finished.current = true
          onFinish()
        }
        return
      }
      setPhase('rest')
      setRemaining(REST_MS)
      beep(sound)
      return
    }
    if (phase === 'rest') {
      setSetIdx((i) => i + 1)
      setPhase('work')
      setRemaining(timed ? level.target * 1000 : 0)
      beep(sound)
    }
  }

  useEffect(() => {
    if (!running) return
    if (remaining > 0) return
    if (phase === 'work' && !timed) return
    advance()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, running])

  const start = () => {
    if (phase === 'idle') setPhase('work')
    if (phase === 'work' && timed && remaining === 0) setRemaining(level.target * 1000)
    setRunning(true)
  }

  const totalMs = timed ? level.target * 1000 : 0
  const progress = totalMs > 0 && phase === 'work' ? 1 - remaining / totalMs : 0
  const big = phase === 'rest' ? fmtClock(remaining) : timed ? fmtClock(remaining) : `${level.target}`

  return (
    <Sheet open title={exercise.nama} onClose={onClose}>
      <div className="flex flex-col gap-5">
        <ExerciseDemo exerciseId={level.exerciseId} className="mx-auto aspect-square w-full max-w-[280px]" rounded="rounded-3xl" />

        <div className="text-center">
          <p className="text-2xs font-semibold tracking-wide text-volt uppercase">
            {phase === 'rest' ? 'Istirahat' : phase === 'done' ? 'Selesai' : `${family.judul} · level ${levelIndex(level, family.key) + 1}`}
          </p>
          <p className="tabular mt-1 text-[3.4rem] leading-none font-black">
            {phase === 'done' ? '✓' : big}
            {phase !== 'done' && (
              <span className="ml-1 text-base font-semibold text-faint">
                {phase === 'rest' ? '' : timed ? 'detik' : level.perSide ? 'rep/sisi' : 'rep'}
              </span>
            )}
          </p>
          <p className="mt-1 text-sm text-muted">
            Set {Math.min(setIdx + 1, item.sets)} dari {item.sets} · target {fmtTarget(level)}
          </p>
        </div>

        <div className="h-1.5 overflow-hidden rounded-full bg-shell">
          <div className="h-full rounded-full bg-volt transition-[width] duration-200" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>

        <div className="flex flex-col gap-2">
          {phase === 'done' ? (
            <Btn size="lg" onClick={onClose}>
              Tutup
            </Btn>
          ) : (
            <>
              <Btn
                size="lg"
                icon={running ? <Pause className="size-5" /> : <Play className="size-5" />}
                onClick={() => (running ? setRunning(false) : start())}
              >
                {running ? 'Jeda' : phase === 'idle' ? 'Mulai' : 'Lanjut'}
              </Btn>
              {!timed && (
                <Btn variant="dark" size="lg" onClick={advance} disabled={phase === 'rest'}>
                  Set selesai
                </Btn>
              )}
              <Btn variant="ghost" icon={<SkipForward className="size-4" />} onClick={advance} className="text-faint">
                Lewati set ini
              </Btn>
            </>
          )}
        </div>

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
      </div>
    </Sheet>
  )
}

function levelIndex(level: Level, familyKey: string) {
  const fam = familyOf(familyKey)
  return Math.max(0, fam.levels.findIndex((l) => l === level))
}
