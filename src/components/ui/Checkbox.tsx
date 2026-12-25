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
      className={`group inline-flex min-h-9 cursor-pointer items-start gap-2.5 select-none max-sm:min-h-11 max-sm:items-center ${className}`}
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
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[var(--pd-radius-sm)] border-2 border-[var(--pd-color-ink-pure)] transition-colors duration-150 group-has-[:focus-visible]:shadow-[0_0_0_2px_var(--pd-color-surface),0_0_0_4px_var(--pd-color-ink-pure)] ${
          checked
            ? 'bg-[var(--pd-color-accent)] text-[var(--pd-color-ink-pure)]'
            : 'bg-[var(--pd-color-surface)] text-transparent group-hover:bg-[var(--pd-color-buttery)]'
        }`}
      >
        <svg viewBox="0 0 12 12" className="size-3.5" fill="none" aria-hidden="true">
          <path
            d="M2.2 6.3 4.8 8.9 9.8 3.1"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span
        className={`text-[15px] leading-[1.45] font-bold ${
          checked
            ? 'text-[var(--pd-color-ink-secondary)] line-through'
            : 'text-[var(--pd-color-ink)]'
        }`}
      >
        {label}
      </span>
    </label>
  )
}
