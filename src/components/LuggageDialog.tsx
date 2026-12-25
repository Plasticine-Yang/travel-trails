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
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)] p-[17px] text-[var(--pd-color-ink-on-dark)]">
        <h2
          id="luggage-dialog-title"
          className="fp-display inline-flex items-center gap-2 text-[22px] leading-none font-black tracking-[0.02em] text-[var(--pd-color-accent)] sm:text-[26px]"
        >
          <HugeiconsIcon icon={Luggage01Icon} className="size-5 shrink-0" aria-hidden="true" />
          <span>行李寄存点（{luggagePoints.length} 处）</span>
        </h2>

        <SegmentedControl
          compact
          surface="bone"
          value={dayFilter}
          options={DAY_TAB_OPTIONS}
          onValueChange={setDayFilter}
          aria-label="按天筛选行李寄存点"
        />
      </div>

      <div className="min-h-0 flex-1 divide-y-[1.5px] divide-[var(--pd-color-ink)]/20 overflow-x-hidden overflow-y-auto px-[17px] thin-scroll">
        {visiblePoints.map((lp) => {
          const isFocused = lp.id === focusedLuggageId
          return (
            <div
              key={lp.id}
              id={`luggage-item-${lp.id}`}
              className={`space-y-3 py-5 transition-colors duration-150 ${
                isFocused
                  ? '-mx-[17px] bg-[var(--pd-color-buttery)] px-[17px]'
                  : ''
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="ink">{lp.dayLabel}</Badge>
                    <Badge variant="stamp">{lp.badge}</Badge>
                  </div>
                  <h3 className="text-base leading-6 font-bold text-[var(--pd-color-ink-pure)]">
                    {lp.title}
                  </h3>
                </div>

                <span className="fp-mono shrink-0 text-xs font-semibold text-[var(--pd-color-ink-pure)]">
                  {lp.cost}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-1.5 text-sm leading-[1.5] sm:grid-cols-[88px_minmax(0,1fr)] sm:gap-x-3">
                <dt className="font-bold text-[var(--pd-color-ink-secondary)]">位置</dt>
                <dd className="max-w-[44ch] text-[var(--pd-color-ink)]">{lp.location}</dd>

                <dt className="font-bold text-[var(--pd-color-ink-secondary)]">存箱时机</dt>
                <dd className="max-w-[44ch] tabular-nums text-[var(--pd-color-ink)]">{lp.dropWindow}</dd>

                <dt className="font-bold text-[var(--pd-color-ink-secondary)]">取箱/带离</dt>
                <dd className="max-w-[44ch] tabular-nums text-[var(--pd-color-ink)]">{lp.pickupWindow}</dd>

                <dt className="font-bold text-[var(--pd-color-ink-secondary)]">操作说明</dt>
                <dd className="max-w-[44ch] text-[var(--pd-color-ink)]">{lp.instructions}</dd>

                <dt className="font-bold text-[var(--pd-color-ink-secondary)]">非包车兜底</dt>
                <dd className="max-w-[44ch] text-[var(--pd-color-ink-secondary)]">{lp.fallbackTip}</dd>
              </dl>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  variant="yellow-pill"
                  size="sm"
                  iconStart={<HugeiconsIcon icon={Route01Icon} aria-hidden="true" />}
                  onClick={() => onHighlightOnMap(lp)}
                >
                  在路线图定位
                </Button>
                <Button
                  variant="ink-outline"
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

      <div className="flex justify-end border-t-[1.5px] border-[var(--pd-color-ink)] px-[17px] py-3">
        <Button variant="gate" size="sm" onClick={onClose}>
          关闭
        </Button>
      </div>
    </Dialog>
  )
}
