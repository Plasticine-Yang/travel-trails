import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Location01Icon, Luggage01Icon, Route01Icon } from '@hugeicons/core-free-icons'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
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
    <GlassDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <GlassDialogContent className="flex max-h-[88dvh] w-[min(46rem,calc(100%-2rem))] flex-col">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <GlassDialogTitle className="!mb-0 flex items-center gap-2 text-base font-semibold leading-snug sm:text-lg">
              <HugeiconsIcon
                icon={Luggage01Icon}
                className="size-4 shrink-0 text-[var(--pd-color-luggage)]"
                aria-hidden="true"
              />
              <span>全程行李寄存与随车转运点（{luggagePoints.length} 处）</span>
            </GlassDialogTitle>
            <GlassDialogDescription className="!mt-0 text-xs text-[var(--pd-color-ink-muted)]">
              不折返酒店取箱，D1–D4 每天大件行李衔接位置、免费额度与非包车兜底寄存点一览
            </GlassDialogDescription>
          </div>

          <GlassTabs
            size="sm"
            value={dayFilter}
            onValueChange={setDayFilter}
            options={DAY_TAB_OPTIONS}
            aria-label="按天筛选行李寄存点"
          />
        </div>

        <div className="min-h-0 flex-1 divide-y divide-[var(--pd-color-border)] overflow-x-hidden overflow-y-auto border-y border-[var(--pd-color-border)] pr-1 thin-scroll">
          {visiblePoints.map((lp) => {
            const isFocused = lp.id === focusedLuggageId
            return (
              <div
                key={lp.id}
                id={`luggage-item-${lp.id}`}
                className={`space-y-3 px-2.5 py-4 transition-colors duration-150 ${
                  isFocused ? 'luggage-tint rounded-[var(--pd-radius-sm)]' : ''
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--pd-color-ink-muted)]">
                      <span className="font-mono font-semibold text-[var(--pd-color-accent)] tabular-nums">
                        {lp.dayLabel}
                      </span>
                      <span>·</span>
                      <span className="font-medium text-[var(--pd-color-luggage)]">
                        {lp.badge}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--pd-color-ink)] sm:text-[15px]">
                      {lp.title}
                    </h3>
                  </div>

                  <span className="shrink-0 font-mono text-xs font-semibold text-[var(--pd-color-ink)]">
                    {lp.cost}
                  </span>
                </div>

                <dl className="grid grid-cols-1 gap-1.5 text-xs leading-relaxed sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-x-3">
                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">位置</dt>
                  <dd className="text-[var(--pd-color-ink)]">{lp.location}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">存箱时机</dt>
                  <dd className="tabular-nums text-[var(--pd-color-ink)]">{lp.dropWindow}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">取箱/带离</dt>
                  <dd className="tabular-nums text-[var(--pd-color-ink)]">{lp.pickupWindow}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">操作说明</dt>
                  <dd className="text-[var(--pd-color-ink)]">{lp.instructions}</dd>

                  <dt className="font-medium text-[var(--pd-color-ink-muted)]">非包车兜底</dt>
                  <dd className="text-[var(--pd-color-ink-muted)]">{lp.fallbackTip}</dd>
                </dl>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <GlassButton
                    size="sm"
                    iconPosition="start"
                    icon={<HugeiconsIcon icon={Route01Icon} aria-hidden="true" />}
                    onClick={() => onHighlightOnMap(lp)}
                  >
                    在路线图定位
                  </GlassButton>
                  <GlassButton
                    size="sm"
                    iconPosition="start"
                    icon={<HugeiconsIcon icon={Location01Icon} aria-hidden="true" />}
                    onClick={() => onInspectStop(lp.stopId)}
                  >
                    查看站点攻略
                  </GlassButton>
                </div>
              </div>
            )
          })}
        </div>

        <GlassDialogFooter>
          <GlassDialogClose variant="quiet">关闭</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  )
}
