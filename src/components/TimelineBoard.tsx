import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Luggage01Icon, MinusSignIcon, PlusSignIcon } from '@hugeicons/core-free-icons'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassButtonGroupText,
  RangeSlider,
} from '@/components/liquid-glass'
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

const KIND_CLASS: Record<StopKind, string> = {
  spot: 'kind-spot-tint',
  transit: 'kind-transit-tint',
  flight: 'kind-transit-tint',
  food: 'kind-food-tint',
  hotel: 'kind-hotel-tint',
}

const KIND_COLOR_VAR: Record<StopKind, string> = {
  spot: 'var(--pd-color-kind-spot)',
  transit: 'var(--pd-color-kind-transit)',
  flight: 'var(--pd-color-kind-transit)',
  food: 'var(--pd-color-kind-food)',
  hotel: 'var(--pd-color-kind-hotel)',
}

const KIND_LABEL: Record<StopKind, string> = {
  spot: '景点',
  food: '餐食',
  transit: '交通',
  flight: '航班',
  hotel: '住宿',
}

const LEGEND_ITEMS: { label: string; colorVar: string }[] = [
  { label: '核心景点', colorVar: 'var(--pd-color-kind-spot)' },
  { label: '交通 / 航班', colorVar: 'var(--pd-color-kind-transit)' },
  { label: '餐食', colorVar: 'var(--pd-color-kind-food)' },
  { label: '住宿', colorVar: 'var(--pd-color-kind-hotel)' },
]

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
    <section aria-labelledby="timeline-heading" className="space-y-3">
      <div className="flex flex-col gap-3 border-b border-[var(--pd-color-border)] pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h2 id="timeline-heading" className="text-base font-semibold text-[var(--pd-color-ink)]">
            四天时间轴
          </h2>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--pd-color-ink)]">
            {LEGEND_ITEMS.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.colorVar }}
                />
                <span>{item.label}</span>
              </span>
            ))}
            <span className="inline-flex items-center gap-1 text-[var(--pd-color-ink-muted)]">
              <HugeiconsIcon
                icon={Luggage01Icon}
                className="size-3.5 text-[var(--pd-color-luggage)]"
                aria-hidden="true"
              />
              <span>含行李存/取</span>
            </span>
          </div>
        </div>

        {/* Liquid Glass Timeline Zoom Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-32 sm:w-40">
            <RangeSlider
              label=""
              showValue={false}
              min={35}
              max={130}
              step={5}
              value={zoomPct}
              onChange={setZoomPct}
              size="sm"
              startIcon="none"
              endIcon="none"
            />
          </div>

          <GlassButtonGroup size="md" aria-label="时间轴展开比例控制">
            <GlassButtonGroupItem
              aria-label="缩窄查看四天全貌"
              onClick={() => setZoomPct(35)}
            >
              全貌
            </GlassButtonGroupItem>
            <GlassButtonGroupSeparator />
            <GlassButtonGroupItem
              aria-label="缩小时间轴"
              disabled={zoomPct <= 35}
              onClick={() => setZoomPct((cur) => Math.max(35, cur - 10))}
            >
              <HugeiconsIcon icon={MinusSignIcon} aria-hidden="true" />
            </GlassButtonGroupItem>
            <GlassButtonGroupSeparator />
            <GlassButtonGroupText className="px-2 font-mono text-xs tabular-nums">
              {zoomPct}%
            </GlassButtonGroupText>
            <GlassButtonGroupSeparator />
            <GlassButtonGroupItem
              aria-label="放大时间轴"
              disabled={zoomPct >= 130}
              onClick={() => setZoomPct((cur) => Math.min(130, cur + 10))}
            >
              <HugeiconsIcon icon={PlusSignIcon} aria-hidden="true" />
            </GlassButtonGroupItem>
            <GlassButtonGroupSeparator />
            <GlassButtonGroupItem
              aria-label="恢复完整展开不省略文字"
              onClick={() => setZoomPct(100)}
            >
              完整
            </GlassButtonGroupItem>
          </GlassButtonGroup>
        </div>
      </div>

      <p
        aria-live="polite"
        className="h-5 truncate text-xs leading-5 text-[var(--pd-color-ink-muted)] tabular-nums"
      >
        {readout || '\u00A0'}
      </p>

      <div className="overflow-x-auto rounded-[var(--pd-radius-md)] border border-[var(--pd-color-border)] bg-[var(--pd-color-bg)] thin-scroll">
        <div
          style={
            isCompactOverview
              ? { width: '100%' }
              : { width: `${trackPx + 132}px` }
          }
          className="min-w-full"
        >
          {/* Ruler row */}
          <div className="grid grid-cols-[84px_minmax(0,1fr)] items-center border-b border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] py-2 sm:grid-cols-[124px_minmax(0,1fr)]">
            <span className="sticky left-0 z-20 bg-[var(--pd-color-surface-raised)] px-3 text-xs font-medium text-[var(--pd-color-ink-muted)]">
              日期
            </span>
            <div className="relative h-4 pr-3">
              {TICKS.map((hr) => {
                const pct = ((hr * 60 - START_MIN) / SPAN_MIN) * 100
                return (
                  <span
                    key={hr}
                    style={{ left: `${pct.toFixed(2)}%` }}
                    className="absolute -translate-x-1/2 font-mono text-xs tabular-nums text-[var(--pd-color-ink-muted)]"
                  >
                    {String(hr).padStart(2, '0')}
                  </span>
                )
              })}
            </div>
          </div>

          {/* 4 Day tracks */}
          <div className="divide-y divide-[var(--pd-color-border)]">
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
                    ? approxLabelWidth(seg.label) + 14 + (seg.luggagePointId ? 20 : 0) + 20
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
                  className={`grid grid-cols-[84px_minmax(0,1fr)] items-stretch transition-opacity duration-150 sm:grid-cols-[124px_minmax(0,1fr)] ${
                    isDimmed ? 'opacity-45 hover:opacity-100' : ''
                  }`}
                >
                  <div className="sticky left-0 z-20 flex flex-col justify-center border-r border-[var(--pd-color-border)] bg-[var(--pd-color-bg)] px-2.5 py-2 sm:px-3">
                    <div className="font-mono text-xs font-semibold text-[var(--pd-color-ink)] tabular-nums">
                      {day.dayLabel}
                    </div>
                    <div className="truncate text-[11px] text-[var(--pd-color-ink-muted)]">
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
                          className="pointer-events-none absolute inset-y-0 w-px bg-[var(--pd-color-border)]/70"
                        />
                      )
                    })}

                    {laidOut.map(({ seg, leftStyle, widthStyle }, idx) => {
                      const info = `${day.dayShort} · ${seg.start}–${seg.end} [${KIND_LABEL[seg.kind]}] ${seg.detail}`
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
                          className={`absolute top-1.5 bottom-1.5 flex items-center gap-1.5 rounded-[var(--pd-radius-sm)] border-[1.5px] px-2 text-left text-[var(--pd-color-ink)] transition-colors duration-150 hover:z-10 ${KIND_CLASS[seg.kind]} ${
                            isCompactOverview ? 'overflow-hidden' : ''
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full"
                            style={{ backgroundColor: KIND_COLOR_VAR[seg.kind] }}
                          />
                          {seg.luggagePointId && (
                            <HugeiconsIcon
                              icon={Luggage01Icon}
                              className="size-3.5 shrink-0 text-[var(--pd-color-luggage)]"
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={`text-xs font-medium leading-none ${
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
    </section>
  )
}
