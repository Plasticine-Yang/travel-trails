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
  surface?: 'bone' | 'lilac'
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onValueChange,
  'aria-label': ariaLabel,
  className = '',
  compact = false,
  surface = 'bone',
}: SegmentedControlProps<T>) {
  const containerTone =
    surface === 'lilac'
      ? 'bg-[var(--pd-color-stage-deep)] border-[1.5px] border-[var(--pd-color-ink-pure)]'
      : 'bg-[var(--pd-color-surface)] border-[1.5px] border-[var(--pd-color-ink)]'

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 rounded-[var(--pd-radius-full)] p-1 ${containerTone} ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value
        const inactiveClass =
          surface === 'lilac'
            ? 'text-[var(--pd-color-ink-on-dark)] hover:text-[var(--pd-color-accent)]'
            : 'text-[var(--pd-color-ink)] hover:bg-[var(--pd-color-buttery)]'

        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(opt.value)}
            className={`fp-mono inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[var(--pd-radius-full)] font-semibold whitespace-nowrap transition-colors duration-150 ${
              compact
                ? 'h-8 px-3 text-xs max-sm:min-h-11 max-sm:min-w-11'
                : 'h-9 px-3.5 text-xs max-sm:min-h-11 max-sm:min-w-11'
            } ${
              active
                ? 'border border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-accent)] text-[var(--pd-color-ink-pure)]'
                : `border border-transparent ${inactiveClass}`
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
