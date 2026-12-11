import { cx } from '../lib/cx'
import { demoImages } from '../lib/exercises'

/**
 * Two-frame demo loop: the start pose fades into the peak pose and back.
 * Holds have one frame, so they only get a slow zoom.
 */
export function ExerciseDemo({
  exerciseId,
  className,
  rounded = 'rounded-2xl',
}: {
  exerciseId: string
  className?: string
  rounded?: string
}) {
  const img = demoImages(exerciseId)
  return (
    <div className={cx('relative overflow-hidden bg-[#0e1620]', rounded, className)}>
      <img
        src={img.start}
        alt=""
        aria-hidden
        className={cx('absolute inset-0 size-full object-contain', img.peak && 'demo-a')}
        loading="lazy"
        draggable={false}
      />
      {img.peak && (
        <img
          src={img.peak}
          alt=""
          aria-hidden
          className="demo-b absolute inset-0 size-full object-contain"
          loading="lazy"
          draggable={false}
        />
      )}
    </div>
  )
}
