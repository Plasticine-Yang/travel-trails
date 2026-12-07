import { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft02Icon, ArrowRight02Icon, Camera01Icon } from '@hugeicons/core-free-icons'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from '@/components/liquid-glass'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogIcon,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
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
    <GlassDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <GlassDialogContent className="w-[min(54rem,calc(100%-2rem))] max-h-[90dvh] flex flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <GlassDialogIcon>
              <HugeiconsIcon icon={Camera01Icon} className="size-5 text-sky-500" />
            </GlassDialogIcon>
            <div className="flex min-w-0 flex-col gap-1">
              <GlassDialogTitle className="!mb-0 text-base font-semibold leading-snug">
                实景摄影 · {index !== null ? `${index + 1} / ${images.length}` : ''}
              </GlassDialogTitle>
              <GlassDialogDescription className="!mt-0 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                {current?.caption ?? ''}
              </GlassDialogDescription>
            </div>
          </div>

          {images.length > 1 && index !== null && (
            <GlassButtonGroup size="md" aria-label="切换图片">
              <GlassButtonGroupItem
                aria-label="上一张"
                onClick={() => onChangeIndex((index - 1 + images.length) % images.length)}
              >
                <HugeiconsIcon icon={ArrowLeft02Icon} />
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem
                aria-label="下一张"
                onClick={() => onChangeIndex((index + 1) % images.length)}
              >
                <HugeiconsIcon icon={ArrowRight02Icon} />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-[var(--hairline)] bg-black/25">
          {current && (
            <img
              src={assetUrl(current.src)}
              alt={current.caption}
              className="max-h-[60dvh] w-full object-contain"
            />
          )}
        </div>

        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1 thin-scroll">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => onChangeIndex(i)}
                className={`relative h-12 w-18 shrink-0 overflow-hidden rounded-xl border transition-all ${
                  i === index
                    ? 'border-sky-500 ring-2 ring-sky-500/35 opacity-100'
                    : 'border-[var(--hairline)] opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={assetUrl(img.src)}
                  alt={img.caption}
                  className="size-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        <GlassDialogFooter>
          <GlassDialogClose variant="quiet">关闭预览</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
