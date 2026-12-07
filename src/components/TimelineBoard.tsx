import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Clock01Icon } from '@hugeicons/core-free-icons'
import { GlassTabs } from '@/components/liquid-glass'
import type { StopKind, TimelineDay } from '@/data/trips'

interface TimelineBoardProps {
  days: TimelineDay[]
  onSelectStop: (stopId: string, dayId: string) => void
}

const START_MIN = 7 * 60
const END_MIN = 24 * 60
const SPAN_MIN = END_MIN - START_MIN

const TICKS = [7, 9, 11, 13, 15, 17, 19, 21, 23]

const KIND_STYLES: Record<StopKind, { bg: string; dot: string; label: string }> = {
  spot: {
    bg: 'bg-sky-500/18 text-sky-900 dark:bg-sky-400/22 dark:text-sky-100 border-sky-500/30',
    dot: 'bg-sky-500',
    label: '景点游玩',
  },
  food: {
    bg: 'bg-amber-500/18 text-amber-950 dark:bg-amber-400/22 dark:text-amber-100 border-amber-500/30',
    dot: 'bg-amber-500',
    label: '地道美食',
  },
  transit: {
    bg: 'bg-emerald-500/16 text-emerald-950 dark:bg-emerald-400/20 dark:text-emerald-100 border-emerald-500/30',
    dot: 'bg-emerald-500',
    label: '索道 / 交通',
  },
  flight: {
    bg: 'bg-violet-500/18 text-violet-950 dark:bg-violet-400/22 dark:text-violet-100 border-violet-500/30',
    dot: 'bg-violet-500',
    label: '往返航班',
  },
  hotel: {
    bg: 'bg-slate-500/14 text-slate-900 dark:bg-slate-400/18 dark:text-slate-100 border-slate-500/25',
    dot: 'bg-slate-500',
    label: '酒店住宿',
  },
}

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function TimelineBoard({ days, onSelectStop }: TimelineBoardProps) {
  const [readout, setReadout] = useState(
    '悬停或点击下方任意时段块查看精确时间与地点，点击即平滑跳转至详情卡片'
  )
  const [mobileDay, setMobileDay] = useState<string>(days[0]?.dayId ?? 'd1')

  const activeMobile = days.find((d) => d.dayId === mobileDay) ?? days[0]

  return (
    <section
      aria-label="四天时间轴总览"
      className="apple-panel rounded-[28px] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
            <HugeiconsIcon icon={Clock01Icon} className="size-4" />
          </div>
          <div>
            <h2 className="text-[17px] font-semibold tracking-tight text-[var(--ink)]">
              四天时间轴总览
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              07:00 – 24:00 · 一眼看清几点在何处，点击直达对应站点
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-secondary)]">
          {(['spot', 'food', 'transit', 'flight', 'hotel'] as StopKind[]).map((k) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <i className={`size-2 rounded-full ${KIND_STYLES[k].dot}`} />
              {KIND_STYLES[k].label}
            </span>
          ))}
        </div>
      </div>

      {/* Desktop horizontal ruler matrix */}
      <div className="hidden md:block">
        <div className="mb-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--ink-secondary)]">
          {readout}
        </div>

        <div className="overflow-x-auto thin-scroll">
          <div className="min-w-[880px]">
            {/* Ruler row */}
            <div className="mb-2 grid grid-cols-[148px_minmax(0,1fr)] items-center gap-3">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                日期 / 主阵地
              </div>
              <div className="relative h-5">
                {TICKS.map((hr) => {
                  const pct = ((hr * 60 - START_MIN) / SPAN_MIN) * 100
                  return (
                    <span
                      key={hr}
                      style={{ left: `${pct.toFixed(2)}%` }}
                      className="absolute -translate-x-1/2 text-[11px] font-medium tabular-nums text-[var(--ink-muted)]"
                    >
                      {String(hr).padStart(2, '0')}:00
                    </span>
                  )
                })}
              </div>
            </div>

            {/* Day rows */}
            <div className="flex flex-col gap-2.5">
              {days.map((day) => (
                <div
                  key={day.dayId}
                  className="grid grid-cols-[148px_minmax(0,1fr)] items-center gap-3"
                >
                  <div className="flex flex-col">
                    <span
                      className="text-xs font-semibold tracking-tight"
                      style={{ color: day.accent }}
                    >
                      {day.dayLabel}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)]">{day.placeHint}</span>
                  </div>

                  <div className="relative h-12 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)]">
                    {/* Subtle vertical 2-hour guide lines */}
                    {TICKS.slice(1).map((hr) => {
                      const pct = ((hr * 60 - START_MIN) / SPAN_MIN) * 100
                      return (
                        <span
                          key={hr}
                          style={{ left: `${pct.toFixed(2)}%` }}
                          className="pointer-events-none absolute inset-y-0 w-px bg-[var(--hairline)]"
                        />
                      )
                    })}

                    {day.segments.map((seg, idx) => {
                      const m0 = Math.max(START_MIN, toMin(seg.start))
                      const m1 = Math.min(END_MIN, toMin(seg.end))
                      const dur = Math.max(25, m1 - m0)
                      const leftPct = ((m0 - START_MIN) / SPAN_MIN) * 100
                      const widthPct = (dur / SPAN_MIN) * 100
                      const info = `${day.dayShort} · ${seg.start}–${seg.end} ｜ ${seg.detail}`
                      const style = KIND_STYLES[seg.kind]

                      return (
                        <button
                          key={`${seg.stopId}-${idx}`}
                          type="button"
                          title={info}
                          style={{
                            left: `calc(${leftPct.toFixed(3)}% + 2px)`,
                            width: `calc(${widthPct.toFixed(3)}% - 4px)`,
                          }}
                          onMouseEnter={() => setReadout(info)}
                          onFocus={() => setReadout(info)}
                          onClick={() => onSelectStop(seg.stopId, day.dayId)}
                          className={`group absolute top-1.5 bottom-1.5 flex flex-col justify-center overflow-hidden rounded-xl border px-2 text-left transition-all duration-150 hover:z-10 hover:scale-[1.02] hover:shadow-md focus-visible:outline-2 focus-visible:outline-sky-500 ${style.bg}`}
                        >
                          <span className="truncate text-[11.5px] font-semibold leading-tight">
                            {seg.label}
                          </span>
                          {dur >= 100 && (
                            <span className="truncate text-[10px] opacity-75 tabular-nums">
                              {seg.start}–{seg.end}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile day switcher using GlassTabs */}
      <div className="md:hidden">
        <div className="mb-3 flex justify-center">
          <GlassTabs
            size="sm"
            value={mobileDay}
            onValueChange={setMobileDay}
            options={days.map((d) => ({
              value: d.dayId,
              label: d.dayLabel.split(' · ')[0],
            }))}
            aria-label="移动端时间轴日期切换"
          />
        </div>

        {activeMobile && (
          <div className="flex flex-col gap-2">
            {activeMobile.segments.map((seg, idx) => {
              const style = KIND_STYLES[seg.kind]
              return (
                <button
                  key={`${seg.stopId}-${idx}`}
                  type="button"
                  onClick={() => onSelectStop(seg.stopId, activeMobile.dayId)}
                  className="flex items-start gap-3 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)] p-3 text-left transition active:scale-[0.99]"
                >
                  <span className="w-20 shrink-0 pt-0.5 text-xs font-semibold tabular-nums text-[var(--ink-secondary)]">
                    {seg.start}–{seg.end}
                  </span>
                  <span className={`mt-1.5 size-2 shrink-0 rounded-full ${style.dot}`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[var(--ink)]">{seg.label}</div>
                    <div className="mt-0.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {seg.detail}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
