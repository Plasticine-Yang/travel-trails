import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Airplane01Icon,
  BedSingle02Icon,
  Clock01Icon,
  Luggage01Icon,
  MinusSignIcon,
  MountainIcon,
  PlusSignIcon,
  Restaurant01Icon,
  Route01Icon,
} from '@hugeicons/core-free-icons'
import { Button, Card, CardBody, CardHeader, RangeSlider } from '@/components/ui'
import type { StopKind, TimelineDay } from '@/data/trips'

interface TimelineBoardProps {
  days: TimelineDay[]
  activeDay: string
  onOpenStopDetail: (stopId: string) => void
}

const START_MIN = 7 * 60
const END_MIN = 24 * 60
const SPAN_MIN = END_MIN - START_MIN
const TICKS = [7, 9, 11, 13, 15, 17, 19, 21, 23]

// Flat riso 4-kind color encoding with Pure Black borders
const KIND_CLASS: Record<StopKind, string> = {
  spot: 'bg-[var(--pd-color-accent)] text-[var(--pd-color-ink-pure)] border-[1.5px] border-[var(--pd-color-ink-pure)] hover:bg-[var(--pd-color-buttery)]',
  transit:
    'bg-[var(--pd-color-stage-deep)] text-[var(--pd-color-ink-on-dark)] border-[1.5px] border-[var(--pd-color-ink-pure)] hover:bg-[var(--pd-color-ink-pure)]',
  flight:
    'bg-[var(--pd-color-stage-deep)] text-[var(--pd-color-ink-on-dark)] border-[1.5px] border-[var(--pd-color-ink-pure)] hover:bg-[var(--pd-color-ink-pure)]',
  food: 'bg-[var(--pd-color-pink)] text-[var(--pd-color-ink-pure)] border-[1.5px] border-[var(--pd-color-ink-pure)] hover:bg-[var(--pd-color-buttery)]',
  hotel:
    'bg-[var(--pd-color-matcha)] text-[var(--pd-color-ink-pure)] border-[1.5px] border-dashed border-[var(--pd-color-ink-pure)] hover:bg-[var(--pd-color-buttery)]',
}

const KIND_LABEL: Record<StopKind, string> = {
  spot: '景点',
  food: '餐食',
  transit: '交通',
  flight: '航班',
  hotel: '住宿',
}

function getKindIcon(kind: StopKind) {
  if (kind === 'spot') return MountainIcon
  if (kind === 'flight') return Airplane01Icon
  if (kind === 'food') return Restaurant01Icon
  if (kind === 'hotel') return BedSingle02Icon
  return Route01Icon
}

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function approxLabelWidth(text: string): number {
  let w = 0
  for (const ch of text) {
    w += ch.charCodeAt(0) > 127 ? 12.2 : 7.2
  }
  return Math.ceil(w)
}

export function TimelineBoard({ days, activeDay, onOpenStopDetail }: TimelineBoardProps) {
  const [zoomPct, setZoomPct] = useState<number>(100)
  const [readout, setReadout] = useState<string>('')

  const isCompactOverview = zoomPct <= 45
  const expandFullLabels = zoomPct >= 85
  const trackPx = Math.round(920 + ((Math.max(45, zoomPct) - 45) / (130 - 45)) * 2280)

  return (
    <Card id="timeline-section" tone="bone" className="scroll-mt-6 overflow-hidden">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <HugeiconsIcon
              icon={Clock01Icon}
              className="size-5 shrink-0 text-[var(--pd-color-ink-pure)]"
              aria-hidden="true"
            />
            <h2
              id="timeline-heading"
              className="fp-display text-[28px] leading-[0.95] font-black tracking-[0.02em] text-[var(--pd-color-ink-pure)] sm:text-[34px]"
            >
              四天时间轴
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[var(--pd-color-ink)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block size-3.5 shrink-0 rounded-[var(--pd-radius-sm)] border border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-accent)]"
              />
              <span>核心景点</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block size-3.5 shrink-0 rounded-[var(--pd-radius-sm)] border border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)]"
              />
              <span>交通 / 航班</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block size-3.5 shrink-0 rounded-[var(--pd-radius-sm)] border border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-pink)]"
              />
              <span>餐食</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block size-3.5 shrink-0 rounded-[var(--pd-radius-sm)] border border-dashed border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-matcha)]"
              />
              <span>住宿</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <HugeiconsIcon icon={Luggage01Icon} className="size-3.5" aria-hidden="true" />
              <span>含行李存/取</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-28 sm:w-36">
            <RangeSlider
              aria-label="缩放时间轴比例"
              min={35}
              max={130}
              step={5}
              value={zoomPct}
              onChange={setZoomPct}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="时间轴展开比例控制">
            <Button variant="ink-outline" size="sm" onClick={() => setZoomPct(35)}>
              全貌
            </Button>
            <Button
              variant="ink-outline"
              size="icon"
              aria-label="缩小时间轴"
              disabled={zoomPct <= 35}
              onClick={() => setZoomPct((cur) => Math.max(35, cur - 10))}
              iconStart={<HugeiconsIcon icon={MinusSignIcon} aria-hidden="true" />}
            />
            <span className="fp-mono min-w-[3.25rem] text-center text-xs font-semibold tabular-nums text-[var(--pd-color-ink)]">
              {zoomPct}%
            </span>
            <Button
              variant="ink-outline"
              size="icon"
              aria-label="放大时间轴"
              disabled={zoomPct >= 130}
              onClick={() => setZoomPct((cur) => Math.min(130, cur + 10))}
              iconStart={<HugeiconsIcon icon={PlusSignIcon} aria-hidden="true" />}
            />
            <Button variant="yellow-pill" size="sm" onClick={() => setZoomPct(100)}>
              完整
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardBody className="space-y-0 p-0">
        <p
          aria-live="polite"
          className="fp-mono truncate border-b-[1.5px] border-[var(--pd-color-ink)] bg-[var(--pd-color-buttery)] px-[17px] py-2 text-xs leading-5 font-semibold tabular-nums text-[var(--pd-color-ink-pure)]"
        >
          {readout || '悬停或点击任意时间块查看站点详情'}
        </p>

        <div className="overflow-x-auto thin-scroll">
          <div
            style={isCompactOverview ? { width: '100%' } : { width: `${trackPx + 132}px` }}
            className="min-w-full"
          >
            {/* Ruler row */}
            <div className="grid grid-cols-[100px_minmax(0,1fr)] items-center border-b-[1.5px] border-[var(--pd-color-ink)] bg-[var(--pd-color-stage-deep)] py-2 text-[var(--pd-color-ink-on-dark)] sm:grid-cols-[128px_minmax(0,1fr)]">
              <span className="fp-mono sticky left-0 z-20 bg-[var(--pd-color-stage-deep)] px-3 text-xs font-semibold">
                日期
              </span>
              <div className="relative h-4 pr-3">
                {TICKS.map((hr) => {
                  const pct = ((hr * 60 - START_MIN) / SPAN_MIN) * 100
                  return (
                    <span
                      key={hr}
                      style={{ left: `${pct.toFixed(2)}%` }}
                      className="fp-mono absolute -translate-x-1/2 text-xs font-semibold tabular-nums"
                    >
                      {String(hr).padStart(2, '0')}
                    </span>
                  )
                })}
              </div>
            </div>

            {/* 4 Day tracks */}
            <div className="divide-y-[1.5px] divide-[var(--pd-color-ink)]/25">
              {days.map((day) => {
                const isDimmed = activeDay !== 'all' && activeDay !== day.dayId

                const laidOut = (() => {
                  if (isCompactOverview) {
                    return day.segments.map((seg) => {
                      const m0 = Math.max(START_MIN, toMin(seg.start))
                      const m1 = Math.min(END_MIN, toMin(seg.end))
                      const dur = Math.max(15, m1 - m0)
                      return {
                        seg,
                        leftStyle: `calc(${(((m0 - START_MIN) / SPAN_MIN) * 100).toFixed(3)}% + 1px)`,
                        widthStyle: `calc(${((dur / SPAN_MIN) * 100).toFixed(3)}% - 2px)`,
                      }
                    })
                  }

                  let cursorRight = 0
                  const items = day.segments.map((seg, i) => {
                    const m0 = Math.max(START_MIN, toMin(seg.start))
                    const m1 = Math.min(END_MIN, toMin(seg.end))
                    const naturalLeft = ((m0 - START_MIN) / SPAN_MIN) * trackPx
                    const naturalW = Math.max(24, ((m1 - m0) / SPAN_MIN) * trackPx - 4)
                    const neededW = expandFullLabels
                      ? approxLabelWidth(seg.label) + 34 + (seg.luggagePointId ? 18 : 0) + 12
                      : naturalW
                    let leftPx = Math.max(naturalLeft, cursorRight)
                    const widthPx = Math.max(naturalW, neededW)
                    if (i === day.segments.length - 1 && leftPx + widthPx > trackPx) {
                      leftPx = Math.max(cursorRight, trackPx - widthPx)
                    }
                    cursorRight = leftPx + widthPx + 4
                    return { seg, leftPx, widthPx }
                  })

                  return items.map((item) => ({
                    seg: item.seg,
                    leftStyle: `${Math.round(item.leftPx)}px`,
                    widthStyle: `${Math.round(item.widthPx)}px`,
                  }))
                })()

                return (
                  <div
                    key={day.dayId}
                    className={`grid grid-cols-[100px_minmax(0,1fr)] items-stretch transition-opacity duration-150 sm:grid-cols-[128px_minmax(0,1fr)] ${
                      isDimmed ? 'opacity-40 hover:opacity-100' : ''
                    }`}
                  >
                    <div className="sticky left-0 z-20 flex flex-col justify-center border-r-[1.5px] border-[var(--pd-color-ink)] bg-[var(--pd-color-surface)] px-3 py-2">
                      <div className="fp-mono text-xs font-semibold tabular-nums text-[var(--pd-color-ink-pure)]">
                        {day.dayLabel}
                      </div>
                      <div className="truncate text-xs text-[var(--pd-color-ink-secondary)]">
                        {day.placeHint}
                      </div>
                    </div>

                    <div className="relative h-14 bg-[var(--pd-color-surface)]">
                      {TICKS.slice(1).map((hr) => {
                        const pct = ((hr * 60 - START_MIN) / SPAN_MIN) * 100
                        return (
                          <span
                            key={hr}
                            aria-hidden="true"
                            style={{ left: `${pct.toFixed(2)}%` }}
                            className="pointer-events-none absolute inset-y-0 w-px bg-[var(--pd-color-ink)]/15"
                          />
                        )
                      })}

                      {laidOut.map(({ seg, leftStyle, widthStyle }, idx) => {
                        const info = `${day.dayShort} · ${seg.start}–${seg.end} [${KIND_LABEL[seg.kind]}] ${seg.detail}`
                        const icon = getKindIcon(seg.kind)
                        return (
                          <button
                            key={`${seg.stopId}-${idx}`}
                            type="button"
                            title={info}
                            aria-label={info}
                            style={{
                              left: leftStyle,
                              width: widthStyle,
                            }}
                            onMouseEnter={() => setReadout(info)}
                            onMouseLeave={() => setReadout('')}
                            onFocus={() => setReadout(info)}
                            onBlur={() => setReadout('')}
                            onClick={() => onOpenStopDetail(seg.stopId)}
                            className={`absolute top-1.5 bottom-1.5 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--pd-radius-sm)] px-2 text-left transition-colors duration-150 hover:z-10 ${KIND_CLASS[seg.kind]} ${
                              isCompactOverview ? 'overflow-hidden' : ''
                            }`}
                          >
                            <HugeiconsIcon
                              icon={icon}
                              className="size-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            {seg.luggagePointId && (
                              <HugeiconsIcon
                                icon={Luggage01Icon}
                                className="size-3.5 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`text-xs leading-none font-bold ${
                                isCompactOverview ? 'truncate' : 'whitespace-nowrap'
                              }`}
                            >
                              {seg.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
