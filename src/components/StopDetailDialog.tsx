import { useEffect, useMemo } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Camera01Icon,
  Copy01Icon,
  Location01Icon,
  Luggage01Icon,
  Ticket02Icon,
} from '@hugeicons/core-free-icons'
import {
  Checkbox,
  GlassButton,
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
  GlassDialogTitle,
} from '@/components/liquid-glass/glass-dialog'
import {
  assetUrl,
  type DayPlan,
  type LuggagePoint,
  type StopItem,
  type StopKind,
  type TicketCategory,
  type TripRecord,
} from '@/data/trips'

interface StopDetailDialogProps {
  stopId: string | null
  trip: TripRecord
  checkedTicketIds: Record<string, boolean>
  onToggleTicket: (ticketId: string) => void
  onSelectStop: (stopId: string) => void
  onClose: () => void
  onOpenImageBySrc: (src: string) => void
  onCopyText: (label: string, text: string) => void
  onJumpToChecklist: (ticketId: string) => void
  onOpenLuggage: (luggageId: string) => void
}

const KIND_CLASS: Record<StopKind, string> = {
  spot: 'kind-spot-tint',
  transit: 'kind-transit-tint',
  flight: 'kind-transit-tint',
  food: 'kind-food-tint',
  hotel: 'kind-hotel-tint',
}

const KIND_NAME: Record<StopKind, string> = {
  spot: '景点',
  transit: '交通',
  flight: '航班',
  food: '餐食',
  hotel: '住宿',
}

const TICKET_CATEGORY_LABEL: Record<TicketCategory, string> = {
  entry: '景点门票',
  internal: '园内交通 / 讲解 / 演艺',
  transit: '跨城 / 市内交通',
}

interface FlatStopEntry {
  stop: StopItem
  day: DayPlan
}

export function StopDetailDialog({
  stopId,
  trip,
  checkedTicketIds,
  onToggleTicket,
  onSelectStop,
  onClose,
  onOpenImageBySrc,
  onCopyText,
  onJumpToChecklist,
  onOpenLuggage,
}: StopDetailDialogProps) {
  const flatStops = useMemo<FlatStopEntry[]>(() => {
    const out: FlatStopEntry[] = []
    for (const day of trip.dayPlans) {
      for (const stop of day.stops) {
        out.push({ stop, day })
      }
    }
    return out
  }, [trip.dayPlans])

  const currentIdx = stopId ? flatStops.findIndex((entry) => entry.stop.id === stopId) : -1
  const current = currentIdx >= 0 ? flatStops[currentIdx] : null
  const prevEntry = currentIdx > 0 ? flatStops[currentIdx - 1] : null
  const nextEntry = currentIdx >= 0 && currentIdx < flatStops.length - 1 ? flatStops[currentIdx + 1] : null

  const stopTickets = useMemo(
    () => (current ? trip.tickets.filter((t) => t.stopId === current.stop.id) : []),
    [current, trip.tickets],
  )

  const luggagePoint: LuggagePoint | null = useMemo(() => {
    if (!current) return null
    if (current.stop.luggagePointId) {
      const byId = trip.luggagePoints.find((lp) => lp.id === current.stop.luggagePointId)
      if (byId) return byId
    }
    return trip.luggagePoints.find((lp) => lp.stopId === current.stop.id) ?? null
  }, [current, trip.luggagePoints])

  useEffect(() => {
    if (!current) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && prevEntry) {
        e.preventDefault()
        onSelectStop(prevEntry.stop.id)
      } else if (e.key === 'ArrowRight' && nextEntry) {
        e.preventDefault()
        onSelectStop(nextEntry.stop.id)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [current, prevEntry, nextEntry, onSelectStop])

  return (
    <GlassDialog
      open={current !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
    >
      <GlassDialogContent className="flex max-h-[88dvh] w-[min(46rem,calc(100%-2rem))] flex-col">
        {current && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-[var(--pd-color-accent)] tabular-nums">
                    {current.day.label} · {current.day.date.split(' · ')[0]} · #{current.stop.stepNo}
                  </span>
                  <span className="font-mono font-medium text-[var(--pd-color-ink)] tabular-nums">
                    {current.stop.timeSpan}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 font-medium text-[var(--pd-color-ink)] ${KIND_CLASS[current.stop.kind]}`}
                  >
                    {KIND_NAME[current.stop.kind]} · {current.stop.badge}
                  </span>
                </div>

                <GlassDialogTitle className="!mb-0 text-base font-semibold leading-snug sm:text-lg">
                  {current.stop.title}
                </GlassDialogTitle>
                <GlassDialogDescription className="!mt-0 flex items-center gap-1.5 text-xs text-[var(--pd-color-ink-muted)]">
                  <HugeiconsIcon icon={Location01Icon} className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {current.stop.location} · 预计 {current.stop.duration}
                  </span>
                </GlassDialogDescription>
              </div>

              <GlassButtonGroup size="md" aria-label="切换行程站点">
                <GlassButtonGroupItem
                  aria-label="上一站"
                  disabled={!prevEntry}
                  onClick={() => prevEntry && onSelectStop(prevEntry.stop.id)}
                >
                  <HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden="true" />
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem
                  aria-label="下一站"
                  disabled={!nextEntry}
                  onClick={() => nextEntry && onSelectStop(nextEntry.stop.id)}
                >
                  <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto border-y border-[var(--pd-color-border)] py-4 pr-1 thin-scroll">
              {luggagePoint && (
                <div className="luggage-tint flex flex-col gap-2.5 rounded-[var(--pd-radius-md)] border p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pd-color-ink)]">
                      <HugeiconsIcon
                        icon={Luggage01Icon}
                        className="size-4 shrink-0 text-[var(--pd-color-luggage)]"
                        aria-hidden="true"
                      />
                      <span>{luggagePoint.badge} · {luggagePoint.cost}</span>
                    </span>
                    <GlassButton
                      size="sm"
                      onClick={() => onOpenLuggage(luggagePoint.id)}
                    >
                      查看全部寄存点
                    </GlassButton>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--pd-color-ink)]">
                    <span className="font-medium">存/取时段：</span>
                    <span className="tabular-nums">
                      {luggagePoint.dropWindow} → {luggagePoint.pickupWindow}
                    </span>
                    <br />
                    {luggagePoint.instructions}
                  </p>
                </div>
              )}

              <ul className="space-y-2 text-sm leading-relaxed text-[var(--pd-color-ink)]">
                {current.stop.lines.map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 size-1 shrink-0 rounded-full bg-[var(--pd-color-ink-muted)]"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              {current.stop.image && (
                <figure className="space-y-2">
                  <button
                    type="button"
                    onClick={() => onOpenImageBySrc(current.stop.image!)}
                    className="group relative block aspect-[16/10] w-full max-w-[540px] overflow-hidden rounded-[var(--pd-radius-md)] bg-[var(--pd-color-surface)] text-left"
                  >
                    <img
                      src={assetUrl(current.stop.image)}
                      alt={current.stop.imageCaption ?? current.stop.title}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-[var(--pd-color-bg)]/88 px-2.5 py-1 text-xs font-medium text-[var(--pd-color-ink)]">
                      <HugeiconsIcon icon={Camera01Icon} className="size-3.5" aria-hidden="true" />
                      <span>查看大图</span>
                    </span>
                  </button>
                  {current.stop.imageCaption && (
                    <figcaption className="text-xs text-[var(--pd-color-ink-muted)]">
                      {current.stop.imageCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              {stopTickets.length > 0 && (
                <div className="space-y-3 border-t border-[var(--pd-color-border)] pt-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--pd-color-ink)]">
                    <HugeiconsIcon
                      icon={Ticket02Icon}
                      className="size-4 shrink-0 text-[var(--pd-color-accent)]"
                      aria-hidden="true"
                    />
                    <span>本站点购票与预约指引（{stopTickets.length} 项）</span>
                  </div>

                  <div className="divide-y divide-[var(--pd-color-border)] border-t border-[var(--pd-color-border)]">
                    {stopTickets.map((item) => {
                      const checked = Boolean(checkedTicketIds[item.id])
                      return (
                        <div key={item.id} className="space-y-2.5 py-3.5">
                          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-x-3">
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="pl-8 text-xs text-[var(--pd-color-ink-muted)]">
                                {TICKET_CATEGORY_LABEL[item.category]} ·{' '}
                                {item.required ? '必买 / 必约' : '按需选购'}
                              </div>
                              <Checkbox
                                shape="circle"
                                size="md"
                                checked={checked}
                                onChange={() => onToggleTicket(item.id)}
                                label={item.name}
                              />
                            </div>
                            <span className="shrink-0 pl-8 font-mono text-sm font-semibold tabular-nums text-[var(--pd-color-accent)] sm:pl-0 sm:pt-4">
                              {item.price}
                            </span>
                          </div>

                          <dl className="grid grid-cols-1 gap-1.5 pl-8 text-xs leading-relaxed sm:grid-cols-[76px_minmax(0,1fr)] sm:gap-x-3">
                            <dt className="font-medium text-[var(--pd-color-ink-muted)]">购买渠道</dt>
                            <dd className="text-[var(--pd-color-ink)]">{item.channel}</dd>

                            <dt className="font-medium text-[var(--pd-color-ink-muted)]">放票时机</dt>
                            <dd className="tabular-nums text-[var(--pd-color-ink)]">{item.timing}</dd>

                            <dt className="font-medium text-[var(--pd-color-ink-muted)]">核验方式</dt>
                            <dd className="text-[var(--pd-color-ink)]">{item.entryMethod}</dd>

                            <dt className="font-medium text-[var(--pd-color-ink-muted)]">防坑提示</dt>
                            <dd className="text-[var(--pd-color-ink-muted)]">{item.tip}</dd>
                          </dl>

                          <div className="flex flex-wrap items-center gap-2 pl-8">
                            {item.copyKeyword && (
                              <GlassButton
                                size="sm"
                                iconPosition="start"
                                icon={<HugeiconsIcon icon={Copy01Icon} aria-hidden="true" />}
                                onClick={() => onCopyText('购票渠道名', item.copyKeyword!)}
                              >
                                复制「{item.copyKeyword}」
                              </GlassButton>
                            )}
                            <GlassButton
                              size="sm"
                              iconPosition="start"
                              icon={<HugeiconsIcon icon={Location01Icon} aria-hidden="true" />}
                              onClick={() => onJumpToChecklist(item.id)}
                            >
                              定位到购票总清单
                            </GlassButton>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {current.stop.connectorAfter && nextEntry && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[var(--pd-color-border)] pt-3.5 text-xs">
                  <span className="text-[var(--pd-color-ink-muted)] tabular-nums">
                    下一程衔接：{current.stop.connectorAfter.distance} · {current.stop.connectorAfter.duration}
                  </span>
                  <GlassButton
                    size="sm"
                    iconPosition="end"
                    icon={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
                    onClick={() => onSelectStop(nextEntry.stop.id)}
                  >
                    下一站：{nextEntry.stop.title.split('（')[0]}
                  </GlassButton>
                </div>
              )}
            </div>

            <GlassDialogFooter className="flex items-center justify-between gap-2 pt-1">
              <span className="font-mono text-xs text-[var(--pd-color-ink-muted)] tabular-nums">
                {currentIdx + 1} / {flatStops.length} 站 · 支持 ← / → 键切换
              </span>
              <GlassDialogClose variant="quiet">关闭</GlassDialogClose>
            </GlassDialogFooter>
          </>
        )}
      </GlassDialogContent>
    </GlassDialog>
  )
}
