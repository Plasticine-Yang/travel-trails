import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant =
  | 'gate'
  | 'outlined'
  | 'ink-outline'
  | 'yellow-pill'
  | 'link'
  | 'destructive'

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  iconStart?: ReactNode
  iconEnd?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  gate: 'bg-[var(--pd-color-surface)] text-[var(--pd-color-ink-pure)] border-[1.5px] border-[var(--pd-color-ink-pure)] hover:bg-[var(--pd-color-buttery)]',
  outlined:
    'bg-transparent text-[var(--pd-color-accent)] border-2 border-[var(--pd-color-accent)] hover:bg-[var(--pd-color-accent)] hover:text-[var(--pd-color-ink-pure)]',
  'ink-outline':
    'bg-transparent text-[var(--pd-color-ink)] border-[1.5px] border-[var(--pd-color-ink)] hover:bg-[var(--pd-color-buttery)] hover:text-[var(--pd-color-ink-pure)]',
  'yellow-pill':
    'bg-[var(--pd-color-accent)] text-[var(--pd-color-ink-pure)] border-[1.5px] border-[var(--pd-color-ink-pure)] hover:bg-[var(--pd-color-buttery)]',
  link: 'bg-transparent text-[var(--pd-color-ink-on-dark)] border border-transparent hover:text-[var(--pd-color-accent)] fp-mono font-normal tracking-[0.05em]',
  destructive:
    'bg-transparent text-[var(--pd-color-danger-ink)] border-[1.5px] border-[var(--pd-color-danger)] hover:bg-[var(--pd-color-pink)] hover:text-[var(--pd-color-ink-pure)]',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-[14px] text-[13px] gap-1.5 max-sm:min-h-11',
  md: 'h-10 px-[17px] text-[15px] gap-2 max-sm:min-h-11',
  lg: 'h-11 px-[20px] text-[16px] gap-2 max-sm:min-h-11',
  icon: 'size-9 p-0 max-sm:size-11',
}

export function Button({
  variant = 'ink-outline',
  size = 'md',
  iconStart,
  iconEnd,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const isLink = variant === 'link'
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[var(--pd-radius-full)] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${
        isLink
          ? 'max-w-full min-h-9 whitespace-normal px-2 py-1 text-left text-xs leading-[1.45] max-sm:min-h-11'
          : `whitespace-nowrap font-bold tracking-[0.05em] ${SIZE_CLASSES[size]}`
      } ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {iconStart && (
        <span className="inline-flex size-4 shrink-0 items-center justify-center">{iconStart}</span>
      )}
      {isLink ? (
        <span className="underline decoration-1 underline-offset-4">{children}</span>
      ) : (
        children
      )}
      {iconEnd && (
        <span className="inline-flex size-4 shrink-0 items-center justify-center">{iconEnd}</span>
      )}
    </button>
  )
}
