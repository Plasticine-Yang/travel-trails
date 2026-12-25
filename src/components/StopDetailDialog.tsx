import { useEffect, useMemo } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Camera01Icon,
  Location01Icon,
  Luggage01Icon,
  Ticket02Icon,
} from '@hugeicons/core-free-icons'
import { Badge, Button, Checkbox, Dialog } from '@/components/ui'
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
  onOpenLuggage: (luggageId: string) => void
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
  const nextEntry =
    currentIdx >= 0 && currentIdx < flatStops.length - 1 ? flatStops[currentIdx + 1] : null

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
    <Dialog
      open={current !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose()
      }}
      ariaLabelledBy="stop-detail-title"
      ariaDescribedBy="stop-detail-desc"
    >
      {current && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b-[1.5px] border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)] p-[17px] text-[var(--pd-color-ink-on-dark)]">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="yellow">
                  {current.day.label} · #{current.stop.stepNo}
                </Badge>
                <span className="fp-mono font-semibold tabular-nums">
                  {current.stop.timeSpan}
                </span>
                <Badge variant="stamp">
                  {KIND_NAME[current.stop.kind]} · {current.stop.badge}
                </Badge>
              </div>

              <h2
                id="stop-detail-title"
                className="fp-display text-[24px] leading-[1.05] font-black tracking-[0.02em] text-[var(--pd-color-accent)] sm:text-[30px]"
              >
                {current.stop.title}
              </h2>
              <p
                id="stop-detail-desc"
                className="flex items-center gap-1.5 text-sm leading-5 text-[var(--pd-color-ink-on-dark)]"
              >
                <HugeiconsIcon icon={Location01Icon} className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  {current.stop.location} · {current.stop.duration}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outlined"
                size="icon"
                aria-label="上一站"
                disabled={!prevEntry}
                onClick={() => prevEntry && onSelectStop(prevEntry.stop.id)}
                iconStart={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden="true" />}
              />
              <Button
                variant="outlined"
                size="icon"
                aria-label="下一站"
                disabled={!nextEntry}
                onClick={() => nextEntry && onSelectStop(nextEntry.stop.id)}
                iconStart={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
              />
            </div>
          </div>

          <div className="min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto p-[17px] thin-scroll">
            {luggagePoint && (
              <div className="flex flex-col gap-2 bg-[var(--pd-color-matcha)] p-[17px] text-[var(--pd-color-ink)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--pd-color-ink-pure)]">
                    <HugeiconsIcon icon={Luggage01Icon} className="size-4 shrink-0" aria-hidden="true" />
                    <span>
                      {luggagePoint.badge} · {luggagePoint.cost}
                    </span>
                  </span>
                  <Button
                    variant="ink-outline"
                    size="sm"
                    onClick={() => onOpenLuggage(luggagePoint.id)}
                  >
                    查看全部寄存点
                  </Button>
                </div>
                <p className="max-w-[46ch] text-sm leading-[1.5] text-[var(--pd-color-ink)]">
                  <span className="font-bold">存/取时段：</span>
                  <span className="tabular-nums">
                    {luggagePoint.dropWindow} → {luggagePoint.pickupWindow}
                  </span>
                  <br />
                  {luggagePoint.instructions}
                </p>
              </div>
            )}

            <ul className="space-y-2.5 text-sm leading-[1.5] text-[var(--pd-color-ink)]">
              {current.stop.lines.map((line, i) => (
                <li key={i} className="flex max-w-[48ch] items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--pd-color-ink-pure)]"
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
                  className="group relative block aspect-[16/10] w-full max-w-[540px] cursor-pointer overflow-hidden rounded-[var(--pd-radius-md)] border-2 border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)] text-left"
                >
                  <img
                    src={assetUrl(current.stop.image)}
                    alt={current.stop.imageCaption ?? current.stop.title}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>
                <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs leading-4 text-[var(--pd-color-ink-secondary)]">
                  <span>{current.stop.imageCaption}</span>
                  <Button
                    variant="ink-outline"
                    size="sm"
                    iconStart={<HugeiconsIcon icon={Camera01Icon} aria-hidden="true" />}
                    onClick={() => onOpenImageBySrc(current.stop.image!)}
                  >
                    查看大图
                  </Button>
                </figcaption>
              </figure>
            )}

            {stopTickets.length > 0 && (
              <div className="space-y-3 border-t-[1.5px] border-[var(--pd-color-ink)]/25 pt-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--pd-color-ink-pure)]">
                  <HugeiconsIcon icon={Ticket02Icon} className="size-4 shrink-0" aria-hidden="true" />
                  <span>本站点购票与预约（{stopTickets.length} 项）</span>
                </div>

                <div className="divide-y-[1.5px] divide-[var(--pd-color-ink)]/20 border-y-[1.5px] border-[var(--pd-color-ink)]/20">
                  {stopTickets.map((item) => {
                    const checked = Boolean(checkedTicketIds[item.id])
                    return (
                      <div key={item.id} className="space-y-3 py-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-x-3">
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 pl-7">
                              <Badge variant="stamp">{TICKET_CATEGORY_LABEL[item.category]}</Badge>
                              <Badge variant={item.required ? 'ink' : 'stamp'}>
                                {item.required ? '必买 / 必约' : '按需选购'}
                              </Badge>
                            </div>
                            <Checkbox
                              checked={checked}
                              onChange={() => onToggleTicket(item.id)}
                              label={item.name}
                            />
                          </div>
                          <span className="fp-mono shrink-0 pl-7 text-sm font-semibold tabular-nums text-[var(--pd-color-ink-pure)] sm:pl-0 sm:pt-6">
                            {item.price}
                          </span>
                        </div>

                        <dl className="grid grid-cols-1 gap-1.5 pl-7 text-sm leading-[1.5] sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-x-3">
                          <dt className="font-bold text-[var(--pd-color-ink-secondary)]">购买渠道</dt>
                          <dd className="max-w-[44ch] text-[var(--pd-color-ink)]">{item.channel}</dd>

                          <dt className="font-bold text-[var(--pd-color-ink-secondary)]">放票时机</dt>
                          <dd className="max-w-[44ch] tabular-nums text-[var(--pd-color-ink)]">{item.timing}</dd>

                          <dt className="font-bold text-[var(--pd-color-ink-secondary)]">核验方式</dt>
                          <dd className="max-w-[44ch] text-[var(--pd-color-ink)]">{item.entryMethod}</dd>

                          <dt className="font-bold text-[var(--pd-color-ink-secondary)]">防坑提示</dt>
                          <dd className="max-w-[44ch] text-[var(--pd-color-ink-secondary)]">{item.tip}</dd>
                        </dl>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {current.stop.connectorAfter && nextEntry && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-dashed border-[var(--pd-color-ink)]/35 pt-4 text-sm">
                <span className="tabular-nums text-[var(--pd-color-ink-secondary)]">
                  下一程：{current.stop.connectorAfter.distance} ·{' '}
                  {current.stop.connectorAfter.duration}
                </span>
                <Button
                  variant="ink-outline"
                  size="sm"
                  iconEnd={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
                  onClick={() => onSelectStop(nextEntry.stop.id)}
                >
                  下一站：{nextEntry.stop.title.split('（')[0]}
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 border-t-[1.5px] border-[var(--pd-color-ink)] px-[17px] py-3">
            <span className="fp-mono text-xs font-semibold tabular-nums text-[var(--pd-color-ink-secondary)]">
              {currentIdx + 1} / {flatStops.length}
            </span>
            <Button variant="gate" size="sm" onClick={onClose}>
              关闭
            </Button>
          </div>
        </>
      )}
    </Dialog>
  )
}
