import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  Camera01Icon,
  Location01Icon,
  PlayIcon,
  Shield01Icon,
} from '@hugeicons/core-free-icons'
import { GlassButton } from '@/components/liquid-glass'
import { TimelineBoard } from '@/components/TimelineBoard'
import { assetUrl, type StopItem, type TripRecord } from '@/data/trips'

interface TripViewProps {
  trip: TripRecord
  activeDay: string
  onDayChange: (day: string) => void
  onOpenLightbox: (index: number) => void
  onOpenImageBySrc: (src: string) => void
}

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = Math.round(sec % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function TripView({
  trip,
  activeDay,
  onDayChange,
  onOpenLightbox,
  onOpenImageBySrc,
}: TripViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const videoSectionRef = useRef<HTMLElement | null>(null)
  const [videoOpen, setVideoOpen] = useState(false)
  const [activeChapter, setActiveChapter] = useState(0)
  const [highlightedStop, setHighlightedStop] = useState<string | null>(null)

  const visibleDays =
    activeDay === 'all' ? trip.dayPlans : trip.dayPlans.filter((d) => d.id === activeDay)

  const handleSelectStop = (stopId: string, dayId: string) => {
    if (activeDay !== 'all' && activeDay !== dayId) {
      onDayChange(dayId)
    }
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(stopId)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' })
          setHighlightedStop(stopId)
          setTimeout(() => setHighlightedStop((cur) => (cur === stopId ? null : cur)), 1500)
        }
      }, 60)
    })
  }

  const handleSeekChapter = (idx: number, startSec: number) => {
    setActiveChapter(idx)
    const v = videoRef.current
    if (v) {
      v.currentTime = startSec
      void v.play().catch(() => {})
    }
  }

  const handleTimeUpdate = () => {
    const v = videoRef.current
    if (!v) return
    const t = v.currentTime
    let idx = 0
    for (let i = 0; i < trip.video.chapters.length; i++) {
      if (t >= trip.video.chapters[i].start - 0.2) idx = i
    }
    if (idx !== activeChapter) setActiveChapter(idx)
  }

  const renderStop = (stop: StopItem) => {
    const isHighlighted = highlightedStop === stop.id

    return (
      <li key={stop.id} className="list-none">
        <article
          id={stop.id}
          className={`grid grid-cols-1 gap-3 rounded-[var(--pd-radius-md)] py-6 transition-colors duration-200 sm:grid-cols-[172px_minmax(0,1fr)] sm:gap-8 ${
            isHighlighted ? 'stop-highlight px-3 -mx-3' : ''
          }`}
        >
          {/* Left meta column: step number, time, duration */}
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:flex-col sm:gap-1">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--pd-color-accent)] tabular-nums">
                {stop.stepNo}
              </span>
              <span className="font-mono text-sm font-medium text-[var(--pd-color-ink)] tabular-nums">
                {stop.timeSpan}
              </span>
            </div>
            <span className="text-xs text-[var(--pd-color-ink-muted)]">
              {stop.duration} · {stop.badge}
            </span>
          </div>

          {/* Right editorial content */}
          <div className="min-w-0 space-y-3">
            <div>
              <h3 className="text-[17px] font-semibold leading-snug text-[var(--pd-color-ink)]">
                {stop.title}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--pd-color-ink-muted)]">
                <HugeiconsIcon icon={Location01Icon} className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{stop.location}</span>
              </p>
            </div>

            <ul className="max-w-[64ch] space-y-1.5 text-sm leading-[1.65] text-[var(--pd-color-ink)]">
              {stop.lines.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 size-1 shrink-0 rounded-full bg-[var(--pd-color-ink-muted)]"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            {stop.image && (
              <figure className="pt-1">
                <button
                  type="button"
                  onClick={() => onOpenImageBySrc(stop.image!)}
                  className="group block aspect-[16/10] w-full max-w-[540px] overflow-hidden rounded-[var(--pd-radius-md)] bg-[var(--pd-color-surface)] text-left"
                >
                  <img
                    src={assetUrl(stop.image)}
                    alt={stop.imageCaption ?? stop.title}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>
                {stop.imageCaption && (
                  <figcaption className="mt-2 max-w-[540px] text-xs text-[var(--pd-color-ink-muted)]">
                    {stop.imageCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        </article>

        {/* Quiet transit connector between stops */}
        {stop.connectorAfter && (
          <div className="grid grid-cols-1 border-t border-dashed border-[var(--pd-color-border)] py-2.5 text-xs text-[var(--pd-color-ink-muted)] sm:grid-cols-[172px_minmax(0,1fr)] sm:gap-8">
            <span className="hidden sm:inline" aria-hidden="true" />
            <div className="flex flex-wrap items-center gap-2 tabular-nums">
              <span className="font-medium text-[var(--pd-color-ink)]">
                ↓ {stop.connectorAfter.distance}
              </span>
              <span>·</span>
              <span>{stop.connectorAfter.duration}</span>
            </div>
          </div>
        )}
      </li>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-[920px] flex-col gap-12 px-5 py-8 sm:gap-14 sm:py-12">
      {/* Clean Editorial Trip Header with unified 40px Liquid Glass utility controls */}
      <section aria-labelledby="trip-title" className="flex flex-col gap-5">
        <div className="space-y-3">
          <p className="text-sm font-medium tabular-nums text-[var(--pd-color-ink-muted)]">
            {trip.dates} · {trip.days} 天 {trip.nights} 晚 · 全程无牛肉
          </p>
          <h1
            id="trip-title"
            className="text-[clamp(1.75rem,3.8vw,2.5rem)] font-semibold leading-[1.2] tracking-tight text-[var(--pd-color-ink)]"
          >
            {trip.title}
          </h1>
          <p className="text-sm text-[var(--pd-color-ink-muted)]">{trip.route}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <GlassButton
            size="md"
            material="tinted"
            className="bg-[var(--pd-color-accent)] text-[var(--pd-color-accent-ink)] max-sm:h-11"
            iconPosition="start"
            icon={<HugeiconsIcon icon={PlayIcon} aria-hidden="true" />}
            onClick={() => {
              setVideoOpen((prev) => {
                const next = !prev
                if (next) {
                  requestAnimationFrame(() => {
                    videoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  })
                }
                return next
              })
            }}
          >
            {videoOpen ? '收起视频' : `视频导览 (${formatSec(trip.video.duration)})`}
          </GlassButton>

          <GlassButton
            size="md"
            className="max-sm:h-11"
            iconPosition="start"
            icon={<HugeiconsIcon icon={Camera01Icon} aria-hidden="true" />}
            onClick={() => onOpenLightbox(0)}
          >
            实景图集 ({trip.gallery.length})
          </GlassButton>

          <button
            type="button"
            onClick={() => {
              document.getElementById('audit-section')?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:text-[var(--pd-color-accent)]"
          >
            <HugeiconsIcon icon={Shield01Icon} className="size-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">避坑要点 ({trip.auditNotes.length})</span>
          </button>
        </div>
      </section>

      {/* On-demand Video Tour — revealed directly by the hero trigger without duplicate header chrome */}
      {videoOpen && (
        <section ref={videoSectionRef} aria-label="行程视频导览" className="scroll-mt-20">
          <div className="flex items-center justify-between gap-4 border-b border-[var(--pd-color-border)] pb-3">
            <div className="flex items-baseline gap-3">
              <h2 className="text-base font-semibold text-[var(--pd-color-ink)]">视频导览</h2>
              <span className="font-mono text-xs tabular-nums text-[var(--pd-color-ink-muted)]">
                {formatSec(trip.video.duration)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setVideoOpen(false)}
              className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-[var(--pd-color-ink-muted)] hover:text-[var(--pd-color-ink)]"
            >
              收起
            </button>
          </div>

          <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="overflow-hidden rounded-[var(--pd-radius-md)] bg-[var(--pd-color-surface)]">
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                poster={assetUrl(trip.video.poster)}
                onTimeUpdate={handleTimeUpdate}
                className="aspect-video w-full"
              >
                <source src={assetUrl(trip.video.src)} type="video/mp4" />
              </video>
            </div>

            <div className="flex flex-col divide-y divide-[var(--pd-color-border)] border-y border-[var(--pd-color-border)]">
              {trip.video.chapters.map((ch, idx) => {
                const isActive = idx === activeChapter
                return (
                  <button
                    key={ch.label}
                    type="button"
                    onClick={() => handleSeekChapter(idx, ch.start)}
                    className={`flex min-h-11 items-center gap-3 px-2 py-2 text-left text-sm transition-colors duration-150 ${
                      isActive
                        ? 'font-medium text-[var(--pd-color-accent)]'
                        : 'text-[var(--pd-color-ink-muted)] hover:text-[var(--pd-color-ink)]'
                    }`}
                  >
                    <span className="w-12 shrink-0 font-mono text-xs tabular-nums">
                      {formatSec(ch.start)}
                    </span>
                    <span className="truncate">{ch.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Minimalist 4-Day Timeline */}
      <TimelineBoard days={trip.timeline} activeDay={activeDay} onSelectStop={handleSelectStop} />

      {/* Day-by-Day Vertical Editorial Itinerary */}
      <section className="flex flex-col gap-14" aria-label="分日行程详单">
        {visibleDays.map((day) => (
          <div key={day.id} id={`day-${day.id}`} className="flex flex-col">
            <header className="flex flex-wrap items-end justify-between gap-4 border-t-2 border-[var(--pd-color-ink)] pt-6 pb-4">
              <div className="space-y-1">
                <p className="font-mono text-xs font-semibold tracking-wider text-[var(--pd-color-accent)]">
                  {day.label} · {day.date}
                </p>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--pd-color-ink)] sm:text-2xl">
                  {day.title}
                </h2>
                <p className="max-w-[66ch] text-sm text-[var(--pd-color-ink-muted)]">
                  {day.subtitle}
                </p>
              </div>
              {activeDay !== 'all' && (
                <button
                  type="button"
                  onClick={() => onDayChange('all')}
                  className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-[var(--pd-color-accent)] hover:underline"
                >
                  查看全部 4 天
                </button>
              )}
            </header>

            <ol className="divide-y divide-[var(--pd-color-border)] border-t border-[var(--pd-color-border)]">
              {day.stops.map((stop) => renderStop(stop))}
            </ol>

            {/* Optional Day Branch Alternatives via native <details> */}
            {day.branch && (
              <details className="group mt-4 border-y border-[var(--pd-color-border)]">
                <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-3 text-sm font-medium text-[var(--pd-color-ink)] hover:text-[var(--pd-color-accent)]">
                  <span>{day.branch.tag}</span>
                  <HugeiconsIcon
                    icon={ArrowDown01Icon}
                    className="size-4 shrink-0 text-[var(--pd-color-ink-muted)] transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="space-y-4 pb-5 pt-1">
                  <p className="text-xs leading-relaxed text-[var(--pd-color-ink-muted)]">
                    {day.branch.note}
                  </p>
                  <ul className="divide-y divide-[var(--pd-color-border)] border-t border-[var(--pd-color-border)]">
                    {day.branch.items.map((item) => (
                      <li key={item.title} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start">
                        {item.image && (
                          <button
                            type="button"
                            onClick={() => onOpenImageBySrc(item.image!)}
                            className="aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-[var(--pd-radius-sm)] bg-[var(--pd-color-surface)]"
                          >
                            <img
                              src={assetUrl(item.image)}
                              alt={item.imageCaption ?? item.title}
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          </button>
                        )}
                        <div className="min-w-0 space-y-1">
                          <h3 className="text-sm font-semibold text-[var(--pd-color-ink)]">
                            {item.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-[var(--pd-color-ink-muted)] sm:text-sm">
                            {item.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            )}

            {/* Quiet day-to-day bridge note */}
            {activeDay === 'all' && day.uturnAfter && (
              <div className="mt-6 rounded-[var(--pd-radius-md)] bg-[var(--pd-color-surface)] px-4 py-3.5 text-xs leading-relaxed text-[var(--pd-color-ink-muted)]">
                <span className="font-semibold text-[var(--pd-color-ink)]">
                  {day.uturnAfter.title}
                </span>
                <span className="mx-2">—</span>
                <span>{day.uturnAfter.detail}</span>
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Audit & Adjustments — clean native <details> hairline list */}
      <section
        id="audit-section"
        aria-labelledby="audit-heading"
        className="border-t-2 border-[var(--pd-color-ink)] pt-6"
      >
        <h2
          id="audit-heading"
          className="mb-4 text-xl font-semibold tracking-tight text-[var(--pd-color-ink)]"
        >
          避坑与行程调整
        </h2>

        <div className="divide-y divide-[var(--pd-color-border)] border-y border-[var(--pd-color-border)]">
          {trip.auditNotes.map((note, idx) => (
            <details key={note.id} open={idx === 0} className="group">
              <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-4 py-3.5 text-sm font-medium text-[var(--pd-color-ink)] hover:text-[var(--pd-color-accent)]">
                <span>
                  <span className="mr-2 font-mono text-xs text-[var(--pd-color-accent)] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  {note.title}
                </span>
                <HugeiconsIcon
                  icon={ArrowDown01Icon}
                  className="size-4 shrink-0 text-[var(--pd-color-ink-muted)] transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="space-y-1.5 pb-4 pl-6 text-sm leading-relaxed">
                <p className="text-xs text-[var(--pd-color-ink-muted)]">
                  来源：{note.source}
                </p>
                <p className="max-w-[66ch] text-[var(--pd-color-ink)]">{note.summary}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </main>
  )
}
