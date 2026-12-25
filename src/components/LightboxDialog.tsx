import { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft02Icon, ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { Button, Dialog } from '@/components/ui'
import { assetUrl } from '@/data/trips'

export interface LightboxImage {
  src: string
  caption: string
}

interface LightboxDialogProps {
  images: LightboxImage[]
  index: number | null
  onClose: () => void
  onChangeIndex: (next: number) => void
}

export function LightboxDialog({
  images,
  index,
  onClose,
  onChangeIndex,
}: LightboxDialogProps) {
  const open = index !== null && images.length > 0
  const current = open ? images[index] : null

  useEffect(() => {
    if (!open || index === null) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        onChangeIndex((index - 1 + images.length) % images.length)
      } else if (e.key === 'ArrowRight') {
        onChangeIndex((index + 1) % images.length)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, index, images.length, onChangeIndex])

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
      ariaLabelledBy="lightbox-title"
      ariaDescribedBy="lightbox-caption"
      className="w-[min(54rem,calc(100%-2rem))]"
    >
      <div className="flex items-start justify-between gap-4 rounded-t-[var(--pd-radius-lg)] border-b border-[var(--pd-color-border)] px-5 py-4">
        <div className="min-w-0 flex-1 space-y-1">
          <h2
            id="lightbox-title"
            className="text-[18px] leading-6 font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)]"
          >
            实景摄影 · {index !== null ? `${index + 1} / ${images.length}` : ''}
          </h2>
          <p
            id="lightbox-caption"
            className="text-sm leading-5 text-[var(--pd-color-ink-muted)]"
          >
            {current?.caption ?? ''}
          </p>
        </div>

        {images.length > 1 && index !== null && (
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              variant="outline"
              size="icon"
              aria-label="上一张"
              onClick={() => onChangeIndex((index - 1 + images.length) % images.length)}
              iconStart={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden="true" />}
            />
            <Button
              variant="outline"
              size="icon"
              aria-label="下一张"
              onClick={() => onChangeIndex((index + 1) % images.length)}
              iconStart={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
            />
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden bg-[var(--pd-color-surface)] p-5">
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
          {current && (
            <img
              src={assetUrl(current.src)}
              alt={current.caption}
              className="max-h-[58dvh] w-auto max-w-full rounded-[var(--pd-radius-nested)] border border-[var(--pd-color-border)] object-contain"
            />
          )}
        </div>

        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1 thin-scroll">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                aria-label={`切换到第 ${i + 1} 张`}
                onClick={() => onChangeIndex(i)}
                className={`h-11 w-16 shrink-0 cursor-pointer overflow-hidden rounded-[var(--pd-radius-sm)] border transition-opacity duration-150 ${
                  i === index
                    ? 'border-[var(--pd-color-ink)] opacity-100'
                    : 'border-[var(--pd-color-border)] opacity-55 hover:opacity-100'
                }`}
              >
                <img src={assetUrl(img.src)} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end rounded-b-[var(--pd-radius-lg)] border-t border-[var(--pd-color-border)] px-5 py-3.5">
        <Button variant="secondary" size="sm" onClick={onClose}>
          关闭预览
        </Button>
      </div>
    </Dialog>
  )
}
