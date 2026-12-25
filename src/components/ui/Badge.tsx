import type { HTMLAttributes } from 'react'

export type BadgeVariant = 'solid' | 'soft' | 'outline' | 'destructive'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  solid: 'bg-[var(--pd-color-ink-soft)] text-[var(--pd-color-accent-ink)] border border-transparent',
  soft: 'bg-[var(--pd-color-bg)] text-[var(--pd-color-ink-soft)] border border-transparent',
  outline: 'bg-transparent text-[var(--pd-color-ink)] border border-[var(--pd-color-border)]',
  destructive:
    'bg-[var(--pd-color-surface-raised)] text-[var(--pd-color-danger)] border border-[var(--pd-color-danger)]',
}

export function Badge({ variant = 'soft', className = '', ...props }: BadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-[var(--pd-radius-md)] px-2 py-0.5 text-xs leading-4 font-medium whitespace-nowrap ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  )
}
