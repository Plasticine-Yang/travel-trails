import type { HTMLAttributes } from 'react'

export function Card({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`ui-card min-w-0 ${className}`} {...props} />
}

export function CardHeader({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-t-[var(--pd-radius-lg)] border-b border-[var(--pd-color-border)] px-5 py-4 ${className}`}
      {...props}
    />
  )
}

export function CardBody({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`p-5 ${className}`} {...props} />
}

export function CardFooter({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-b-[var(--pd-radius-lg)] border-t border-[var(--pd-color-border)] px-5 py-3.5 ${className}`}
      {...props}
    />
  )
}
