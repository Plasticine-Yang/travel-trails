import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  iconStart?: ReactNode
  iconEnd?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--pd-color-accent)] text-[var(--pd-color-accent-ink)] border border-transparent hover:bg-[var(--pd-color-ink-soft)]',
  secondary:
    'bg-[var(--pd-color-bg)] text-[var(--pd-color-ink)] border border-transparent hover:bg-[var(--pd-color-border)]/70',
  outline:
    'bg-transparent text-[var(--pd-color-ink)] border border-[var(--pd-color-border)] hover:bg-[var(--pd-color-bg)]',
  ghost:
    'bg-transparent text-[var(--pd-color-ink)] border border-transparent hover:bg-[var(--pd-color-bg)]',
  destructive:
    'bg-transparent text-[var(--pd-color-danger)] border border-[var(--pd-color-border)] hover:border-[var(--pd-color-danger)] hover:bg-[var(--pd-color-surface-raised)]',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-[13px] gap-1.5 max-sm:min-h-11',
  md: 'h-9 px-3.5 text-sm gap-2 max-sm:min-h-11',
  lg: 'h-10 px-4 text-sm gap-2 max-sm:min-h-11',
  icon: 'size-9 p-0 max-sm:size-11',
}

export function Button({
  variant = 'outline',
  size = 'md',
  iconStart,
  iconEnd,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[var(--pd-radius-md)] font-medium whitespace-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {iconStart && <span className="inline-flex size-4 shrink-0 items-center justify-center">{iconStart}</span>}
      {children}
      {iconEnd && <span className="inline-flex size-4 shrink-0 items-center justify-center">{iconEnd}</span>}
    </button>
  )
}
