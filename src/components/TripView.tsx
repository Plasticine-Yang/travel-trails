import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Airplane01Icon,
  ArrowRight02Icon,
  Building03Icon,
  Bus01Icon,
  Camera01Icon,
  Location01Icon,
  PlayIcon,
  Restaurant01Icon,
  Shield01Icon,
  SparklesIcon,
} from '@hugeicons/core-free-icons'
import {
  GlassButton,
  GlassCard,
} from '@/components/liquid-glass'
import {
  GlassAccordion,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionNext,
  GlassAccordionPrevious,
  GlassAccordionTrigger,
} from '@/components/liquid-glass/glass-accordion'
import { TimelineBoard } from '@/components/TimelineBoard'
import { assetUrl, type StopItem, type StopKind, type TripRecord } from '@/data/trips'

interface TripViewProps {
  trip: TripRecord
  activeDay: string
  onDayChange: (day: string) => void
  onOpenLightbox: (index: number) => void
  onOpenImageBySrc: (src: string) => void
  videoSectionRef: React.RefObject<HTMLElement | null>
}

const KIND_META: Record<
  StopKind,
  { icon: typeof Location01Icon; pill: string }
> = {
  flight: {
    icon: Airplane01Icon,
    pill: 'bg-violet-500/14 text-violet-700 dark:text-violet-300',
  },
  hotel: {
    icon: Building03Icon,
    pill: 'bg-slate-500/14 text-slate-700 dark:text-slate-300',
  },
  food: {
    icon: Restaurant01Icon,
    pill: 'bg-amber-500/14 text-amber-800 dark:text-amber-300',
  },
  spot: {
    icon: Camera01Icon,
    pill: 'bg-sky-500/14 text-sky-700 dark:text-sky-300',
  },
  transit: {
    icon: Bus01Icon,
    pill: 'bg-emerald-500/14 text-emerald-700 dark:text-emerald-300',
  },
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
  videoSectionRef,
}: TripViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [videoOpen, setVideoOpen] = useState(true)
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

  const renderStopCard = (stop: StopItem, dayAccent: string) => {
    const meta = KIND_META[stop.kind]
    const isHighlighted = highlightedStop === stop.id

    return (
      <article
        key={stop.id}
        id={stop.id}
        className={`apple-panel flex flex-col justify-between gap-3.5 rounded-[24px] p-4 transition-all duration-300 ${
          isHighlighted ? 'stop-highlight ring-2 ring-sky-500/60' : ''
        }`}
      >
        <div className="space-y-3">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <span
                className="inline-flex size-6 items-center justify-center rounded-full text-[11px] font-bold text-white tabular-nums"
                style={{ backgroundColor: dayAccent }}
              >
                {stop.stepNo}
              </span>
              <span className="text-xs font-semibold tabular-nums text-[var(--ink)]">
                {stop.timeSpan}
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.pill}`}
            >
              <HugeiconsIcon icon={meta.icon} className="size-3" />
              {stop.duration} · {stop.badge}
            </span>
          </div>

          {/* Title & Location */}
          <div>
            <h3 className="text-[15.5px] font-semibold leading-snug text-[var(--ink)]">
              {stop.title}
            </h3>
            <div className="mt-1 flex items-center gap-1 text-xs text-[var(--ink-muted)]">
              <HugeiconsIcon icon={Location01Icon} className="size-3.5 shrink-0" />
              <span>{stop.location}</span>
            </div>
          </div>

          {/* Real Scenic Photo (click to open GlassDialog Lightbox) */}
          {stop.image && (
            <button
              type="button"
              onClick={() => onOpenImageBySrc(stop.image!)}
              className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--hairline)] bg-black/10 text-left"
            >
              <img
                src={assetUrl(stop.image)}
                alt={stop.imageCaption ?? stop.title}
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute right-2.5 bottom-2.5 rounded-full border border-white/25 bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md transition group-hover:bg-black/65">
                放大实景
              </span>
            </button>
          )}

          {/* Details */}
          <ul className="space-y-1.5 text-[12.5px] leading-relaxed text-[var(--ink-secondary)]">
            {stop.lines.map((line, i) => (
              <li key={i} className="flex items-start gap-2">
                <span
                  className="mt-1.5 size-1.5 shrink-0 rounded-full opacity-80"
                  style={{ backgroundColor: dayAccent }}
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-8 px-4 pt-6 pb-20 sm:px-6">
      {/* Trip Hero Stage — vivid Lao Jun Shan panorama behind clear WebGL2 GlassCards & GlassButtons */}
      <section className="relative overflow-hidden rounded-[34px] border border-[var(--hairline-strong)] shadow-xl">
        <img
          src={assetUrl(trip.cover)}
          alt={trip.title}
          className="absolute inset-0 size-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/48 to-black/30"
        />

        <div className="relative z-10 grid gap-6 p-6 sm:p-9 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-end">
          <div className="space-y-4 text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/90">
              <span className="rounded-full border border-white/20 bg-white/12 px-3 py-1 backdrop-blur-md">
                {trip.dates}
              </span>
              <span className="rounded-full border border-white/20 bg-white/12 px-3 py-1 backdrop-blur-md">
                全程无牛肉 · 华住会优先
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">{trip.title}</h1>
            <p className="max-w-2xl text-xs leading-relaxed text-white/85 sm:text-sm">
              {trip.route}
            </p>

            {/* Unified 40px (md) GlassButton row with gap-2 (8px) */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <GlassButton
                size="md"
                material="tinted"
                className="bg-sky-500 text-white"
                icon={<HugeiconsIcon icon={PlayIcon} />}
                onClick={() => {
                  setVideoOpen(true)
                  videoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              >
                视频导览
              </GlassButton>
              <GlassButton
                size="md"
                icon={<HugeiconsIcon icon={Camera01Icon} />}
                onClick={() => onOpenLightbox(0)}
              >
                实景图集 ({trip.gallery.length})
              </GlassButton>
              <GlassButton
                size="md"
                icon={<HugeiconsIcon icon={Shield01Icon} />}
                onClick={() => {
                  document.getElementById('audit-section')?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                排雷复核
              </GlassButton>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <GlassCard className="p-4 text-[var(--ink)]">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                去程 / 回程
              </div>
              <div className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--ink)]">
                CZ3363 / 3395
              </div>
              <div className="mt-1 text-[11px] text-[var(--ink-muted)]">广州 ⇄ 洛阳 · 郑州直飞</div>
            </GlassCard>
            <GlassCard className="p-4 text-[var(--ink)]">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                路线规模
              </div>
              <div className="mt-1.5 text-lg font-semibold tabular-nums text-[var(--ink)]">
                4 天 · 19 站
              </div>
              <div className="mt-1 text-[11px] text-[var(--ink-muted)]">含高铁、直通车与包车</div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Video Tour Panel */}
      <section
        ref={videoSectionRef}
        className="apple-panel rounded-[28px] p-5 sm:p-6"
        aria-label="行程视频导览"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400">
              <HugeiconsIcon icon={PlayIcon} className="size-4" />
            </div>
            <div>
              <h2 className="text-[17px] font-semibold tracking-tight text-[var(--ink)]">
                行程视频导览
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                {formatSec(trip.video.duration)} · 含配音与字幕 · 点击右侧分日章节直达片段
              </p>
            </div>
          </div>
          <GlassButton size="sm" onClick={() => setVideoOpen((v) => !v)}>
            {videoOpen ? '收起视频' : '展开视频'}
          </GlassButton>
        </div>

        {videoOpen && (
          <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)]">
            <div className="overflow-hidden rounded-2xl border border-[var(--hairline)] bg-black">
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

            <aside className="flex flex-col gap-2 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)] p-3.5">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-xs font-semibold text-[var(--ink)]">分日章节跳转</span>
                <span className="text-[11px] text-[var(--ink-muted)]">同步播放进度</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {trip.video.chapters.map((ch, idx) => {
                  const isActive = idx === activeChapter
                  return (
                    <button
                      key={ch.label}
                      type="button"
                      onClick={() => handleSeekChapter(idx, ch.start)}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                        isActive
                          ? 'border-sky-500/45 bg-sky-500/14 text-[var(--ink)] shadow-xs'
                          : 'border-transparent bg-transparent text-[var(--ink-secondary)] hover:border-[var(--hairline)] hover:bg-[var(--surface)]'
                      }`}
                    >
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: `var(--${ch.day})` }}
                      />
                      <span className="w-11 shrink-0 font-mono text-xs tabular-nums opacity-75">
                        {formatSec(ch.start)}
                      </span>
                      <span className="truncate text-xs font-medium">{ch.label}</span>
                    </button>
                  )
                })}
              </div>
            </aside>
          </div>
        )}
      </section>

      {/* 4-Day Timeline Matrix */}
      <TimelineBoard days={trip.timeline} onSelectStop={handleSelectStop} />

      {/* Day-by-Day Route Flow */}
      <section className="flex flex-col gap-8" aria-label="分日实景路线">
        {visibleDays.map((day) => (
          <div key={day.id} id={`day-${day.id}`} className="flex flex-col gap-4">
            {/* Day Header */}
            <div className="flex flex-wrap items-end justify-between gap-3 px-1">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className="rounded-full px-3 py-0.5 text-xs font-bold tracking-wide text-white"
                    style={{ backgroundColor: day.accent }}
                  >
                    {day.label}
                  </span>
                  <span className="text-xs font-medium text-[var(--ink-muted)]">{day.date}</span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)] sm:text-2xl">
                  {day.title}
                </h2>
                <p className="text-xs text-[var(--ink-secondary)] sm:text-sm">{day.subtitle}</p>
              </div>
              {activeDay !== 'all' && (
                <GlassButton size="sm" onClick={() => onDayChange('all')}>
                  查看全部 4 天
                </GlassButton>
              )}
            </div>

            {/* Responsive Stop Cards Grid with Distance & Duration Connector Pills */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {day.stops.map((stop) => (
                <div key={stop.id} className="flex flex-col gap-2">
                  {renderStopCard(stop, day.accent)}
                  {stop.connectorAfter && (
                    <div className="flex items-center justify-center gap-2 py-0.5 text-[11.5px] text-[var(--ink-muted)]">
                      <span className="h-px flex-1 bg-[var(--hairline)]" />
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-3 py-1 font-medium text-[var(--ink-secondary)]">
                        <span className="font-semibold" style={{ color: day.accent }}>
                          {stop.connectorAfter.distance}
                        </span>
                        <span>·</span>
                        <span>{stop.connectorAfter.duration}</span>
                        <HugeiconsIcon icon={ArrowRight02Icon} className="size-3 opacity-65" />
                      </span>
                      <span className="h-px flex-1 bg-[var(--hairline)]" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Day Branch Alternatives / Comparison via GlassAccordion (tiles variant) */}
            {day.branch && (
              <div className="apple-panel rounded-[24px] p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <HugeiconsIcon icon={SparklesIcon} className="size-4 text-sky-500" />
                    <span className="text-sm font-semibold text-[var(--ink)]">
                      {day.branch.tag}
                    </span>
                  </div>
                  <span className="text-xs text-[var(--ink-muted)]">{day.branch.note}</span>
                </div>

                <GlassAccordion
                  variant="tiles"
                  defaultValue={day.branch.items[0] ? [day.branch.items[0].title] : []}
                >
                  <GlassAccordionList>
                    {day.branch.items.map((item) => (
                      <GlassAccordionItem key={item.title} value={item.title}>
                        <GlassAccordionTrigger className="text-sm font-semibold">
                          {item.title}
                        </GlassAccordionTrigger>
                        <GlassAccordionContent>
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            {item.image && (
                              <button
                                type="button"
                                onClick={() => onOpenImageBySrc(item.image!)}
                                className="group relative h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-[var(--hairline)]"
                              >
                                <img
                                  src={assetUrl(item.image)}
                                  alt={item.imageCaption ?? item.title}
                                  loading="lazy"
                                  className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                              </button>
                            )}
                            <p className="text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13px]">
                              {item.detail}
                            </p>
                          </div>
                        </GlassAccordionContent>
                      </GlassAccordionItem>
                    ))}
                  </GlassAccordionList>
                </GlassAccordion>
              </div>
            )}

            {/* Day-to-Day U-Turn Bridge (shown in全景 mode) */}
            {activeDay === 'all' && day.uturnAfter && (
              <div className="flex items-center justify-center py-2">
                <div className="inline-flex flex-col items-center gap-1 rounded-3xl border border-[var(--hairline-strong)] bg-[var(--surface)] px-6 py-3 text-center shadow-xs sm:flex-row sm:gap-3 sm:text-left">
                  <span className="text-xs font-semibold text-[var(--ink)]">
                    {day.uturnAfter.title}
                  </span>
                  <span className="hidden text-[var(--hairline-strong)] sm:inline">|</span>
                  <span className="text-xs text-[var(--ink-muted)]">{day.uturnAfter.detail}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Xiaohongshu Non-Ad Audit Section — GlassAccordion pills with stepper controls */}
      <section
        id="audit-section"
        aria-label="小红书非广告帖与评论区真人排雷复核"
        className="apple-panel rounded-[28px] p-5 sm:p-7"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/14 text-emerald-600 dark:text-emerald-400">
              <HugeiconsIcon icon={Shield01Icon} className="size-4.5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
                小红书非广告帖 &amp; 评论区真人排雷复核
              </h2>
              <p className="text-xs text-[var(--ink-muted)]">
                已主动过滤旅行社与 MCN 广告贴，以下调整均来自高赞素人实测帖及其评论区真实反馈
              </p>
            </div>
          </div>
        </div>

        <GlassAccordion
          variant="pills"
          defaultValue={trip.auditNotes[0] ? [trip.auditNotes[0].id] : []}
        >
          <div className="flex flex-col gap-4">
            <GlassAccordionList>
              {trip.auditNotes.map((note, idx) => (
                <GlassAccordionItem key={note.id} value={note.id}>
                  <GlassAccordionTrigger className="text-sm font-semibold">
                    {idx + 1}. {note.title}
                  </GlassAccordionTrigger>
                  <GlassAccordionContent>
                    <div className="space-y-2 pt-1">
                      <div className="text-[11.5px] font-medium text-sky-600 dark:text-sky-400">
                        实测来源：{note.source}
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13.5px]">
                        {note.summary}
                      </p>
                    </div>
                  </GlassAccordionContent>
                </GlassAccordionItem>
              ))}
            </GlassAccordionList>

            <div className="flex items-center justify-end gap-2">
              <GlassAccordionPrevious size="sm" aria-label="上一条排雷记录">
                上一条
              </GlassAccordionPrevious>
              <GlassAccordionNext size="sm" aria-label="下一条排雷记录">
                下一条
              </GlassAccordionNext>
            </div>
          </div>
        </GlassAccordion>
      </section>
    </main>
  )
}
