import { useEffect, useRef, type ReactNode } from 'react'

interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ariaLabelledBy?: string
  ariaDescribedBy?: string
  className?: string
  children: ReactNode
}

export function Dialog({
  open,
  onOpenChange,
  ariaLabelledBy,
  ariaDescribedBy,
  className = '',
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      onCancel={(e) => {
        e.preventDefault()
        onOpenChange(false)
      }}
      onClose={() => {
        if (open) onOpenChange(false)
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          onOpenChange(false)
        }
      }}
      className={`ui-dialog fp-card m-auto max-h-[88dvh] w-[min(48rem,calc(100%-1.5rem))] flex-col overflow-hidden border-2 border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-surface)] p-0 text-[var(--pd-color-ink)] open:flex ${className}`}
    >
      {open ? children : null}
    </dialog>
  )
}
