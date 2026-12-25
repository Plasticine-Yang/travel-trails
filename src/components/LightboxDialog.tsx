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
      className="w-[min(56rem,calc(100%-1.5rem))]"
    >
      <div className="flex items-start justify-between gap-4 border-b-[1.5px] border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)] p-[17px] text-[var(--pd-color-ink-on-dark)]">
        <div className="min-w-0 flex-1 space-y-1">
          <h2
            id="lightbox-title"
            className="fp-display text-[22px] leading-none font-black tracking-[0.02em] tabular-nums text-[var(--pd-color-accent)] sm:text-[26px]"
          >
            实景摄影 · {index !== null ? `${index + 1} / ${images.length}` : ''}
          </h2>
          <p
            id="lightbox-caption"
            className="max-w-[52ch] text-sm leading-[1.45] text-[var(--pd-color-ink-on-dark)]"
          >
            {current?.caption ?? ''}
          </p>
        </div>

        {images.length > 1 && index !== null && (
          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              variant="outlined"
              size="icon"
              aria-label="上一张"
              onClick={() => onChangeIndex((index - 1 + images.length) % images.length)}
              iconStart={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden="true" />}
            />
            <Button
              variant="outlined"
              size="icon"
              aria-label="下一张"
              onClick={() => onChangeIndex((index + 1) % images.length)}
              iconStart={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
            />
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden bg-[var(--pd-color-surface)] p-[17px]">
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden">
          {current && (
            <img
              src={assetUrl(current.src)}
              alt={current.caption}
              className="max-h-[58dvh] w-auto max-w-full rounded-[var(--pd-radius-md)] border-2 border-[var(--pd-color-ink-pure)] object-contain"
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
                className={`h-11 min-w-14 shrink-0 cursor-pointer overflow-hidden rounded-[var(--pd-radius-sm)] border-2 transition-opacity duration-150 ${
                  i === index
                    ? 'border-[var(--pd-color-ink-pure)] opacity-100 ring-2 ring-[var(--pd-color-accent)]'
                    : 'border-[var(--pd-color-ink)]/40 opacity-60 hover:opacity-100'
                }`}
              >
                <img src={assetUrl(img.src)} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end border-t-[1.5px] border-[var(--pd-color-ink)] px-[17px] py-3">
        <Button variant="gate" size="sm" onClick={onClose}>
          关闭预览
        </Button>
      </div>
    </Dialog>
  )
}
