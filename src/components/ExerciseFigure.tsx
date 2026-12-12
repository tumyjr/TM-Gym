import { useRef, useState } from 'react'

import { MUSCLE_LABELS, ototOf, type Exercise } from '../lib/exercises'
import { cx } from '../lib/cx'
import { ExerciseDemo } from './ExerciseDemo'
import { MuscleMap } from './MuscleMap'

/**
 * Swipeable picture in the set sheet: slide 1 is the movement, slide 2 is the
 * body map that shows which part of the body the movement works.
 */
export function ExerciseFigure({ exercise }: { exercise: Exercise }) {
  const [slide, setSlide] = useState(0)
  const fromX = useRef<number | null>(null)
  const otot = ototOf(exercise.id)
  const names = otot.map((z) => MUSCLE_LABELS[z] ?? z)

  const go = (next: number) => setSlide(Math.max(0, Math.min(1, next)))

  return (
    <div className="flex flex-col gap-2">
      <div
        className="touch-pan-y overflow-hidden"
        onTouchStart={(e) => {
          fromX.current = e.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(e) => {
          const start = fromX.current
          fromX.current = null
          if (start == null) return
          const dx = (e.changedTouches[0]?.clientX ?? start) - start
          if (Math.abs(dx) > 40) go(slide + (dx < 0 ? 1 : -1))
        }}
      >
        <div className="flex transition-transform duration-300" style={{ transform: `translateX(-${slide * 100}%)` }}>
          <div className="w-full shrink-0">
            <ExerciseDemo exerciseId={exercise.id} className="mx-auto aspect-square w-full max-w-[280px]" rounded="rounded-3xl" />
          </div>
          <div className="w-full shrink-0">
            <div className="mx-auto flex aspect-square w-full max-w-[280px] items-center justify-center rounded-3xl bg-[#0e1620] p-3">
              <MuscleMap active={otot} className="h-full w-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1.5">
        {[0, 1].map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={i === 0 ? 'Gambar gerakan' : 'Bagian yang dilatih'}
            aria-pressed={slide === i}
            className={cx('h-1.5 rounded-full transition-all', slide === i ? 'w-5 bg-volt' : 'w-1.5 bg-line-strong')}
          />
        ))}
      </div>

      <p className="text-center text-2xs text-faint">
        {slide === 0
          ? 'Geser ke kiri untuk lihat bagian yang dilatih.'
          : names.length > 0
            ? `Bagian yang dilatih: ${names.join(', ')}.`
            : 'Bagian yang dilatih belum dicatat.'}
      </p>
    </div>
  )
}
