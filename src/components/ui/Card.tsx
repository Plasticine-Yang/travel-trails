import type { HTMLAttributes } from 'react'

export type CardTone = 'bone' | 'lilac' | 'matcha' | 'pink' | 'yellow' | 'buttery'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone
  bordered?: boolean
}

const TONE_CLASSES: Record<CardTone, string> = {
  bone: 'bg-[var(--pd-color-surface)] text-[var(--pd-color-ink)]',
  lilac: 'bg-[var(--pd-color-stage-deep)] text-[var(--pd-color-ink-on-dark)]',
  matcha: 'bg-[var(--pd-color-matcha)] text-[var(--pd-color-ink)]',
  pink: 'bg-[var(--pd-color-pink)] text-[var(--pd-color-ink)]',
  yellow: 'bg-[var(--pd-color-accent)] text-[var(--pd-color-ink-pure)]',
  buttery: 'bg-[var(--pd-color-buttery)] text-[var(--pd-color-ink-pure)]',
}

export function Card({
  tone = 'bone',
  bordered,
  className = '',
  ...props
}: CardProps) {
  const showBorder = bordered ?? tone === 'bone'
  return (
    <div
      className={`fp-card min-w-0 ${TONE_CLASSES[tone]} ${
        showBorder ? 'border-[1.5px] border-[var(--pd-color-ink)]' : ''
      } ${className}`}
      {...props}
    />
  )
}

export function CardHeader({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`border-b-[1.5px] border-current/25 p-[17px] ${className}`}
      {...props}
    />
  )
}

export function CardBody({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-[17px] ${className}`} {...props} />
}

export function CardFooter({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`border-t-[1.5px] border-current/25 p-[17px] ${className}`}
      {...props}
    />
  )
}
