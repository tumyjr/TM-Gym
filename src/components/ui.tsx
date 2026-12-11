import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { cx } from '../lib/cx'

const base =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-semibold transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40'

export const variants = {
  primary: 'bg-volt text-volt-ink hover:bg-[#d2ff58]',
  dark: 'bg-shell-2 text-ink hover:bg-[#26303e] border border-line',
  ghost: 'text-muted hover:text-ink hover:bg-shell',
  danger: 'bg-danger-soft text-danger border border-[#5a2a30]',
} as const

const sizes = {
  sm: 'h-9 px-3.5 text-[0.8rem]',
  md: 'h-11 px-4 text-[0.9rem]',
  lg: 'h-14 px-6 text-[1rem]',
} as const

export function Btn({
  variant = 'primary',
  size = 'md',
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  icon?: ReactNode
}) {
  return (
    <button type={type} className={cx(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
    </button>
  )
}

export function IconBtn({ className, children, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={cx('inline-grid size-10 place-items-center rounded-full text-muted transition hover:bg-shell hover:text-ink active:scale-95 disabled:opacity-40', className)}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-3xl border border-line bg-paper p-4', className)}>{children}</div>
}

export function Chip({ active, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx(
        'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[0.8rem] font-semibold transition active:scale-97',
        active ? 'border-volt bg-volt text-volt-ink' : 'border-line bg-paper text-muted hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-3.5">
      <p className="text-2xs font-semibold tracking-wide text-faint uppercase">{label}</p>
      <p className="tabular mt-1 text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-0.5 text-2xs text-faint">{hint}</p>}
    </div>
  )
}

export function Sheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button type="button" aria-label="Tutup" onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-[fade-up_300ms_var(--ease-out-soft)_both] relative flex w-full max-w-lg flex-col rounded-t-[28px] border border-line bg-shell"
        style={{ maxHeight: 'calc(94svh - var(--inset-top, 0px))' }}
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-[1.05rem] font-bold">{title}</h2>
          <IconBtn onClick={onClose} aria-label="Tutup">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </IconBtn>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4" style={{ paddingBottom: 'calc(var(--inset-bottom, 0px) + 16px)' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export function Bar({ value, max, label, active }: { value: number; max: number; label: string; active?: boolean }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="flex flex-1 flex-col items-center gap-1.5">
      <div className="flex h-24 w-full items-end justify-center rounded-xl bg-shell">
        <div
          className={cx('w-full rounded-xl transition-[height] duration-500', value > 0 ? 'bg-volt' : 'bg-line')}
          style={{ height: `${Math.max(value > 0 ? 8 : 4, pct)}%` }}
          aria-hidden
        />
      </div>
      <span className={cx('text-2xs', active ? 'font-bold text-ink' : 'text-faint')}>{label}</span>
    </div>
  )
}
