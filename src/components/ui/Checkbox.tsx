import { useId } from 'react'

interface CheckboxProps {
  checked: boolean
  onChange: () => void
  label: string
  className?: string
}

export function Checkbox({ checked, onChange, label, className = '' }: CheckboxProps) {
  const id = useId()
  return (
    <label
      htmlFor={id}
      className={`group inline-flex min-h-8 cursor-pointer items-start gap-2.5 select-none max-sm:min-h-11 max-sm:items-center ${className}`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[var(--pd-radius-sm)] border transition-colors duration-150 group-has-[:focus-visible]:shadow-[0_0_0_2px_var(--pd-color-surface-raised),0_0_0_4px_var(--pd-color-ink)] ${
          checked
            ? 'border-[var(--pd-color-ink)] bg-[var(--pd-color-ink)] text-[var(--pd-color-accent-ink)]'
            : 'border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] text-transparent group-hover:border-[var(--pd-color-ink-muted)]'
        }`}
      >
        <svg viewBox="0 0 12 12" className="size-3" fill="none" aria-hidden="true">
          <path
            d="M2.5 6.2 4.8 8.5 9.5 3.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={`text-sm leading-5 font-medium ${
          checked
            ? 'text-[var(--pd-color-ink-muted)] line-through'
            : 'text-[var(--pd-color-ink)]'
        }`}
      >
        {label}
      </span>
    </label>
  )
}
