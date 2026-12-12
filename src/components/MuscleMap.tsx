import { cx } from '../lib/cx'

/**
 * Simple front and back body figure. Every area that a movement works is lit
 * up in volt, so you can see at a glance which part of the body is doing the job.
 */
export function MuscleMap({ active, className }: { active: string[]; className?: string }) {
  const on = (id: string) => active.includes(id)
  const part = (id: string) => cx('stroke-line', on(id) ? 'fill-volt' : 'fill-shell-2')

  return (
    <svg viewBox="0 0 200 160" className={cx('block', className)} role="img" aria-label="Bagian tubuh yang dilatih">
      {/* Front view */}
      <g strokeWidth="1">
        <circle cx="50" cy="14" r="8" className="fill-shell-2 stroke-line" />
        <rect x="36" y="24" width="28" height="6" rx="3" className={part('bahu')} />
        <rect x="39" y="31" width="22" height="10" rx="3" className={part('dada')} />
        <rect x="26" y="31" width="7" height="26" rx="3.5" className="fill-shell-2 stroke-line" />
        <rect x="67" y="31" width="7" height="26" rx="3.5" className="fill-shell-2 stroke-line" />
        <rect x="40" y="42" width="20" height="9" rx="2" className={part('atas')} />
        <rect x="41" y="52" width="18" height="8" rx="2" className={part('bawah')} />
        <rect x="33" y="42" width="6" height="18" rx="2.5" className={part('samping')} />
        <rect x="61" y="42" width="6" height="18" rx="2.5" className={part('samping')} />
        {/* Deep core sits behind the surface muscles, so it gets an outline. */}
        <rect
          x="39.5"
          y="41"
          width="21"
          height="20"
          rx="4"
          className={cx('fill-transparent', on('dalam') ? 'stroke-volt' : 'stroke-line-strong')}
          strokeDasharray="2.5 2.5"
        />
        <rect x="41" y="61" width="18" height="6" rx="3" className="fill-shell-2 stroke-line" />
        <rect x="40" y="68" width="9" height="26" rx="4" className={part('paha')} />
        <rect x="51" y="68" width="9" height="26" rx="4" className={part('paha')} />
        <rect x="40" y="96" width="9" height="22" rx="4" className="fill-shell-2 stroke-line" />
        <rect x="51" y="96" width="9" height="22" rx="4" className="fill-shell-2 stroke-line" />
      </g>

      {/* Back view */}
      <g strokeWidth="1">
        <circle cx="150" cy="14" r="8" className="fill-shell-2 stroke-line" />
        <rect x="136" y="24" width="28" height="6" rx="3" className={part('bahu')} />
        <rect x="139" y="31" width="22" height="13" rx="3" className={part('punggung-atas')} />
        <rect x="126" y="31" width="7" height="26" rx="3.5" className="fill-shell-2 stroke-line" />
        <rect x="167" y="31" width="7" height="26" rx="3.5" className="fill-shell-2 stroke-line" />
        <rect x="141" y="45" width="18" height="11" rx="2.5" className={part('punggung-bawah')} />
        <rect x="140" y="58" width="9" height="9" rx="3.5" className={part('bokong')} />
        <rect x="151" y="58" width="9" height="9" rx="3.5" className={part('bokong')} />
        <rect x="140" y="69" width="9" height="25" rx="4" className={part('paha')} />
        <rect x="151" y="69" width="9" height="25" rx="4" className={part('paha')} />
        <rect x="140" y="96" width="9" height="22" rx="4" className="fill-shell-2 stroke-line" />
        <rect x="151" y="96" width="9" height="22" rx="4" className="fill-shell-2 stroke-line" />
      </g>

      <text x="50" y="130" textAnchor="middle" className="fill-faint text-[7px]">
        Depan
      </text>
      <text x="150" y="130" textAnchor="middle" className="fill-faint text-[7px]">
        Belakang
      </text>
    </svg>
  )
}
