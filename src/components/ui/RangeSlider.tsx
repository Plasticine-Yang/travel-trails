import type { CSSProperties } from 'react'

interface RangeSliderProps {
  value: number
  min: number
  max: number
  step?: number
  onChange: (value: number) => void
  'aria-label': string
  className?: string
}

export function RangeSlider({
  value,
  min,
  max,
  step = 1,
  onChange,
  'aria-label': ariaLabel,
  className = '',
}: RangeSliderProps) {
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0
  return (
    <input
      type="range"
      className={`ui-range appearance-none ${className}`}
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={ariaLabel}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ '--range-pct': `${pct}%` } as CSSProperties}
    />
  )
}
