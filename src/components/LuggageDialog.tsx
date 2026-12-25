import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Location01Icon, Luggage01Icon, Route01Icon } from '@hugeicons/core-free-icons'
import { Badge, Button, Dialog, SegmentedControl } from '@/components/ui'
import type { LuggagePoint } from '@/data/trips'

interface LuggageDialogProps {
  open: boolean
  focusedLuggageId: string | null
  luggagePoints: LuggagePoint[]
  onClose: () => void
  onInspectStop: (stopId: string) => void
  onHighlightOnMap: (luggagePoint: LuggagePoint) => void
}

type DayTab = 'all' | 'd1' | 'd2' | 'd3' | 'd4'

const DAY_TAB_OPTIONS: { value: DayTab; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'd1', label: 'D1' },
  { value: 'd2', label: 'D2' },
  { value: 'd3', label: 'D3' },
  { value: 'd4', label: 'D4' },
]

export function LuggageDialog({
  open,
  focusedLuggageId,
  luggagePoints,
  onClose,
  onInspectStop,
  onHighlightOnMap,
}: LuggageDialogProps) {
  const [dayFilter, setDayFilter] = useState<DayTab>('all')

  useEffect(() => {
    if (!open) return
    if (focusedLuggageId) {
      setDayFilter('all')
      requestAnimationFrame(() => {
        const el = document.getElementById(`luggage-item-${focusedLuggageId}`)
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      })
    }
  }, [open, focusedLuggageId])

  const visiblePoints =
    dayFilter === 'all'
      ? luggagePoints
      : luggagePoints.filter((lp) => lp.dayId === dayFilter)

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
      ariaLabelledBy="luggage-dialog-title"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-[var(--pd-radius-lg)] border-b border-[var(--pd-color-border)] px-5 py-4">
        <h2
          id="luggage-dialog-title"
          className="inline-flex items-center gap-2 text-[18px] leading-7 font-semibold tracking-[-0.025em] text-[var(--pd-color-ink)]"
        >
          <HugeiconsIcon icon={Luggage01Icon} className="size-4 shrink-0" aria-hidden="true" />
          <span>行李寄存点（{luggagePoints.length} 处）</span>
        </h2>

        <SegmentedControl
          compact
          value={dayFilter}
          options={DAY_TAB_OPTIONS}
          onValueChange={setDayFilter}
          aria-label="按天筛选行李寄存点"
        />
      </div>

      <div className="min-h-0 flex-1 divide-y divide-[var(--pd-color-border)] overflow-x-hidden overflow-y-auto px-5 thin-scroll">
        {visiblePoints.map((lp) => {
          const isFocused = lp.id === focusedLuggageId
          return (
            <div
              key={lp.id}
              id={`luggage-item-${lp.id}`}
              className={`space-y-3 py-5 transition-colors duration-150 ${
                isFocused
                  ? '-mx-5 bg-[var(--pd-color-surface)] px-5'
                  : ''
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="solid" className="font-mono">
                      {lp.dayLabel}
                    </Badge>
                    <Badge variant="outline">{lp.badge}</Badge>
                  </div>
                  <h3 className="text-base leading-6 font-semibold text-[var(--pd-color-ink)]">
                    {lp.title}
                  </h3>
                </div>

                <span className="shrink-0 font-mono text-xs font-medium text-[var(--pd-color-ink)]">
                  {lp.cost}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-1.5 text-sm leading-5 sm:grid-cols-[88px_minmax(0,1fr)] sm:gap-x-3">
                <dt className="text-[var(--pd-color-ink-muted)]">位置</dt>
                <dd className="text-[var(--pd-color-ink)]">{lp.location}</dd>

                <dt className="text-[var(--pd-color-ink-muted)]">存箱时机</dt>
                <dd className="tabular-nums text-[var(--pd-color-ink)]">{lp.dropWindow}</dd>

                <dt className="text-[var(--pd-color-ink-muted)]">取箱/带离</dt>
                <dd className="tabular-nums text-[var(--pd-color-ink)]">{lp.pickupWindow}</dd>

                <dt className="text-[var(--pd-color-ink-muted)]">操作说明</dt>
                <dd className="text-[var(--pd-color-ink)]">{lp.instructions}</dd>

                <dt className="text-[var(--pd-color-ink-muted)]">非包车兜底</dt>
                <dd className="text-[var(--pd-color-ink-muted)]">{lp.fallbackTip}</dd>
              </dl>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  variant="secondary"
                  size="sm"
                  iconStart={<HugeiconsIcon icon={Route01Icon} aria-hidden="true" />}
                  onClick={() => onHighlightOnMap(lp)}
                >
                  在路线图定位
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  iconStart={<HugeiconsIcon icon={Location01Icon} aria-hidden="true" />}
                  onClick={() => onInspectStop(lp.stopId)}
                >
                  查看站点攻略
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex justify-end rounded-b-[var(--pd-radius-lg)] border-t border-[var(--pd-color-border)] px-5 py-3.5">
        <Button variant="secondary" size="sm" onClick={onClose}>
          关闭
        </Button>
      </div>
    </Dialog>
  )
}
