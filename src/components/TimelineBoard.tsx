import { useState } from 'react'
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

const KIND_LABEL: Record<StopKind, string> = {
  spot: '景点',
  food: '餐食',
  transit: '交通',
  flight: '航班',
  hotel: '住宿',
}

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

export function TimelineBoard({ days, onSelectStop }: TimelineBoardProps) {
  const [readout, setReadout] = useState('07:00 – 24:00 · 悬停或点击时段跳转至对应站点')
  const [mobileDay, setMobileDay] = useState<string>(days[0]?.dayId ?? 'd1')

  const activeMobile = days.find((d) => d.dayId === mobileDay) ?? days[0]

  return (
    <section aria-labelledby="timeline-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[var(--pd-color-border)] pb-3">
        <h2 id="timeline-heading" className="text-base font-semibold text-[var(--pd-color-ink)]">
          四天时间轴
        </h2>
        <div className="flex items-center gap-4 text-xs text-[var(--pd-color-ink-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="accent-tint inline-block size-2.5 rounded-[2px] border"
            />
            核心景点
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block size-2.5 rounded-[2px] border border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)]"
            />
            交通 · 餐食 · 住宿
          </span>
        </div>
      </div>

      {/* Desktop horizontal ruler */}
      <div className="hidden md:block">
        <p className="mb-3 truncate text-xs text-[var(--pd-color-ink-muted)] tabular-nums">
          {readout}
        </p>

        <div className="overflow-x-auto thin-scroll">
          <div className="min-w-[820px]">
            {/* Ruler ticks */}
            <div className="mb-2 grid grid-cols-[128px_minmax(0,1fr)] items-center gap-4">
              <span className="text-[11px] font-medium text-[var(--pd-color-ink-muted)]">
                日期
              </span>
              <div className="relative h-4">
                {TICKS.map((hr) => {
                  const pct = ((hr * 60 - START_MIN) / SPAN_MIN) * 100
                  return (
                    <span
                      key={hr}
                      style={{ left: `${pct.toFixed(2)}%` }}
                      className="absolute -translate-x-1/2 font-mono text-[11px] tabular-nums text-[var(--pd-color-ink-muted)]"
                    >
                      {String(hr).padStart(2, '0')}
                    </span>
                  )
                })}
              </div>
            </div>

            {/* Day rows */}
            <div className="divide-y divide-[var(--pd-color-border)] border-y border-[var(--pd-color-border)]">
              {days.map((day) => (
                <div
                  key={day.dayId}
                  className="grid grid-cols-[128px_minmax(0,1fr)] items-center gap-4 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-[var(--pd-color-ink)] tabular-nums">
                      {day.dayLabel}
                    </div>
                    <div className="truncate text-[11px] text-[var(--pd-color-ink-muted)]">
                      {day.placeHint}
                    </div>
                  </div>

                  <div className="relative h-12 rounded-[var(--pd-radius-sm)] bg-[var(--pd-color-surface)]">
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

                    {day.segments.map((seg, idx) => {
                      const m0 = Math.max(START_MIN, toMin(seg.start))
                      const m1 = Math.min(END_MIN, toMin(seg.end))
                      const dur = Math.max(42, m1 - m0)
                      const leftPct = ((m0 - START_MIN) / SPAN_MIN) * 100
                      const widthPct = (dur / SPAN_MIN) * 100
                      const info = `${day.dayShort} · ${seg.start}–${seg.end} [${KIND_LABEL[seg.kind]}] ${seg.detail}`
                      const isSpot = seg.kind === 'spot'

                      return (
                        <button
                          key={`${seg.stopId}-${idx}`}
                          type="button"
                          title={info}
                          style={{
                            left: `calc(${leftPct.toFixed(3)}% + 1px)`,
                            width: `calc(${widthPct.toFixed(3)}% - 2px)`,
                          }}
                          onMouseEnter={() => setReadout(info)}
                          onFocus={() => setReadout(info)}
                          onClick={() => onSelectStop(seg.stopId, day.dayId)}
                          className={`absolute top-0.5 bottom-0.5 flex min-w-7 flex-col justify-center overflow-hidden rounded-[var(--pd-radius-sm)] border px-2 text-left transition-colors duration-150 hover:z-10 ${
                            isSpot
                              ? 'accent-tint accent-tint-hover text-[var(--pd-color-ink)]'
                              : 'border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] text-[var(--pd-color-ink)] hover:border-[var(--pd-color-ink-muted)]'
                          }`}
                        >
                          <span className="truncate text-[11px] font-medium leading-tight">
                            {seg.label}
                          </span>
                          {dur >= 105 && (
                            <span className="truncate font-mono text-[10px] text-[var(--pd-color-ink-muted)] tabular-nums">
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

      {/* Mobile GlassTabs day switcher + clean hairline schedule */}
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
          <div className="divide-y divide-[var(--pd-color-border)] border-y border-[var(--pd-color-border)]">
            {activeMobile.segments.map((seg, idx) => (
              <button
                key={`${seg.stopId}-${idx}`}
                type="button"
                onClick={() => onSelectStop(seg.stopId, activeMobile.dayId)}
                className="flex min-h-11 w-full items-baseline gap-3 py-3 text-left transition-colors duration-150 hover:bg-[var(--pd-color-surface)]"
              >
                <span className="w-22 shrink-0 font-mono text-xs tabular-nums text-[var(--pd-color-ink-muted)]">
                  {seg.start}–{seg.end}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-sm font-medium ${
                        seg.kind === 'spot'
                          ? 'text-[var(--pd-color-accent)]'
                          : 'text-[var(--pd-color-ink)]'
                      }`}
                    >
                      {seg.label}
                    </span>
                    <span className="text-[11px] text-[var(--pd-color-ink-muted)]">
                      {KIND_LABEL[seg.kind]}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[var(--pd-color-ink-muted)]">
                    {seg.detail}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
