import { useEffect, useState } from 'react'

export interface ToastInput {
  title: string
  description?: string
}

interface ToastItem extends ToastInput {
  id: number
}

type Listener = (items: ToastItem[]) => void

let seq = 1
let queue: ToastItem[] = []
const listeners = new Set<Listener>()

function notify() {
  for (const fn of listeners) fn([...queue])
}

export function toast(input: ToastInput) {
  const id = seq++
  queue = [...queue, { ...input, id }]
  notify()
  window.setTimeout(() => {
    queue = queue.filter((t) => t.id !== id)
    notify()
  }, 3200)
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([])

  useEffect(() => {
    listeners.add(setItems)
    return () => {
      listeners.delete(setItems)
    }
  }, [])

  if (items.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed top-4 right-4 z-50 flex w-[min(22rem,calc(100%-2rem))] flex-col gap-2"
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="pointer-events-auto rounded-[var(--pd-radius-md)] border border-[var(--pd-color-ink)] bg-[var(--pd-color-ink)] px-4 py-3 text-[var(--pd-color-accent-ink)]"
        >
          <p className="text-sm font-medium leading-5">{item.title}</p>
          {item.description && (
            <p className="mt-0.5 text-xs leading-4 text-[var(--pd-color-accent-ink)]/80">
              {item.description}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
