import type { HTMLAttributes } from 'react'

export type BadgeVariant = 'stamp' | 'ink' | 'yellow' | 'lilac' | 'danger'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  stamp: 'bg-transparent text-current border border-current',
  ink: 'bg-[var(--pd-color-ink)] text-[var(--pd-color-ink-on-dark)] border border-[var(--pd-color-ink)]',
  yellow:
    'bg-[var(--pd-color-accent)] text-[var(--pd-color-ink-pure)] border border-[var(--pd-color-ink-pure)]',
  lilac:
    'bg-[var(--pd-color-stage-deep)] text-[var(--pd-color-ink-on-dark)] border border-[var(--pd-color-stage-deep)]',
  danger:
    'bg-[var(--pd-color-surface)] text-[var(--pd-color-danger-ink)] border-[1.5px] border-[var(--pd-color-danger)]',
}

export function Badge({ variant = 'stamp', className = '', ...props }: BadgeProps) {
  return (
    <span
      className={`fp-mono inline-flex shrink-0 items-center gap-1 rounded-[var(--pd-radius-full)] px-2.5 py-1 text-xs leading-none font-semibold whitespace-nowrap ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  )
}
