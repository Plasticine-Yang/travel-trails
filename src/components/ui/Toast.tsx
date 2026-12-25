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
          className="pointer-events-auto rounded-[var(--pd-radius-md)] border-2 border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-accent)] px-[17px] py-3 text-[var(--pd-color-ink-pure)]"
        >
          <p className="text-sm leading-5 font-bold">{item.title}</p>
          {item.description && (
            <p className="fp-mono mt-1 text-xs leading-4 text-[var(--pd-color-ink-pure)]">
              {item.description}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
