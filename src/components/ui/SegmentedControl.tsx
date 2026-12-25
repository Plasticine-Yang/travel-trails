export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedControlProps<T extends string> {
  value: T
  options: SegmentedOption<T>[]
  onValueChange: (value: T) => void
  'aria-label': string
  className?: string
  compact?: boolean
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onValueChange,
  'aria-label': ariaLabel,
  className = '',
  compact = false,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-0.5 rounded-[var(--pd-radius-md)] bg-[var(--pd-color-bg)] p-1 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(opt.value)}
            className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[var(--pd-radius-md)] font-medium whitespace-nowrap transition-colors duration-150 ${
              compact
                ? 'h-8 px-2.5 text-[13px] max-sm:min-h-11 max-sm:min-w-11'
                : 'h-8 px-3 text-[13px] max-sm:min-h-11 max-sm:min-w-11'
            } ${
              active
                ? 'border border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] text-[var(--pd-color-ink)]'
                : 'border border-transparent text-[var(--pd-color-ink-muted)] hover:text-[var(--pd-color-ink)]'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
