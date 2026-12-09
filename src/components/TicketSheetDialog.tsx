import { useEffect } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Location01Icon, Ticket02Icon } from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import type { TicketCategory, TicketItem } from '@/data/trips'

interface TicketSheetDialogProps {
  open: boolean
  stopTitle: string
  dayLabel: string
  tickets: TicketItem[]
  focusedTicketId: string | null
  onClose: () => void
  onCopyChannel: (label: string, text: string) => void
  onJumpToChecklist: (ticketId: string) => void
}

const CATEGORY_LABEL: Record<TicketCategory, string> = {
  entry: '景点门票',
  internal: '园内交通 / 讲解 / 演艺',
  transit: '跨城 / 市内交通',
}

export function TicketSheetDialog({
  open,
  stopTitle,
  dayLabel,
  tickets,
  focusedTicketId,
  onClose,
  onCopyChannel,
  onJumpToChecklist,
}: TicketSheetDialogProps) {
  useEffect(() => {
    if (!open || !focusedTicketId) return
    const raf = requestAnimationFrame(() => {
      const el = document.getElementById(`dialog-ticket-${focusedTicketId}`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
    return () => cancelAnimationFrame(raf)
  }, [open, focusedTicketId])

  const firstTicketId = tickets[0]?.id ?? ''

  return (
    <GlassDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <GlassDialogContent className="flex max-h-[88dvh] w-[min(44rem,calc(100%-2rem))] flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <GlassDialogTitle className="!mb-0 flex items-center gap-2 text-base font-semibold leading-snug sm:text-lg">
              <HugeiconsIcon
                icon={Ticket02Icon}
                className="size-4 shrink-0 text-[var(--pd-color-accent)]"
                aria-hidden="true"
              />
              <span className="truncate">{stopTitle} · 购票与预约指南</span>
            </GlassDialogTitle>
            <GlassDialogDescription className="!mt-0 text-xs text-[var(--pd-color-ink-muted)] tabular-nums">
              {dayLabel} · 共 {tickets.length} 项相关购票 / 预约场景
            </GlassDialogDescription>
          </div>
        </div>

        <div className="min-h-0 flex-1 divide-y divide-[var(--pd-color-border)] overflow-x-hidden overflow-y-auto border-y border-[var(--pd-color-border)] pr-1 thin-scroll">
          {tickets.map((item) => {
            const isFocused = item.id === focusedTicketId
            return (
              <div
                key={item.id}
                id={`dialog-ticket-${item.id}`}
                className={`space-y-3 px-2.5 py-4 transition-colors duration-150 ${
                  isFocused ? 'rounded-[var(--pd-radius-sm)] bg-[var(--pd-color-surface)]/75' : ''
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--pd-color-ink-muted)]">
                      <span>{CATEGORY_LABEL[item.category]}</span>
                      <span>·</span>
                      <span
                        className={
                          item.required
                            ? 'font-medium text-[var(--pd-color-accent)]'
                            : 'text-[var(--pd-color-ink-muted)]'
                        }
                      >
                        {item.required ? '必买 / 必约' : '按需选购'}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--pd-color-ink)] sm:text-[15px]">
                      {item.name}
                    </h3>
                  </div>

                  <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[var(--pd-color-accent)]">
                    {item.price}
                  </span>
                </div>

                <dl className="grid grid-cols-1 gap-2.5 text-xs leading-relaxed sm:grid-cols-[96px_minmax(0,1fr)] sm:gap-x-4 sm:gap-y-2">
                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">怎么买</dt>
                  <dd className="flex flex-wrap items-center justify-between gap-2 text-[var(--pd-color-ink)]">
                    <span className="min-w-0 flex-1">{item.channel}</span>
                    {item.copyKeyword && (
                      <GlassButton
                        size="sm"
                        className="min-h-10 sm:min-h-8"
                        iconPosition="start"
                        icon={<HugeiconsIcon icon={Copy01Icon} aria-hidden="true" />}
                        onClick={() => onCopyChannel('购票渠道名', item.copyKeyword!)}
                      >
                        复制「{item.copyKeyword}」
                      </GlassButton>
                    )}
                  </dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">购票时机</dt>
                  <dd className="tabular-nums text-[var(--pd-color-ink)]">{item.timing}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">核验方式</dt>
                  <dd className="text-[var(--pd-color-ink)]">{item.entryMethod}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">注意事项</dt>
                  <dd className="text-[var(--pd-color-ink-muted)]">{item.tip}</dd>
                </dl>
              </div>
            )
          })}
        </div>

        <GlassDialogFooter className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {firstTicketId ? (
            <button
              type="button"
              onClick={() => onJumpToChecklist(focusedTicketId ?? firstTicketId)}
              className="inline-flex min-h-11 items-center gap-1.5 px-2 text-xs font-medium text-[var(--pd-color-accent)] hover:underline sm:text-sm"
            >
              <HugeiconsIcon icon={Location01Icon} className="size-4 shrink-0" aria-hidden="true" />
              <span>定位到购票总清单</span>
            </button>
          ) : (
            <span />
          )}
          <GlassDialogClose variant="quiet">关闭指南</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
