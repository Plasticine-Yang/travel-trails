import { HugeiconsIcon } from '@hugeicons/react'
import {
  Airplane01Icon,
  Building03Icon,
  Calendar03Icon,
  Camera01Icon,
  CheckmarkCircle02Icon,
  Compass01Icon,
  Copy01Icon,
  Route01Icon,
  Shield01Icon,
} from '@hugeicons/core-free-icons'
import {
  GlassActionButton,
  GlassButton,
  GlassCard,
} from '@/components/liquid-glass'
import { assetUrl, type TripRecord } from '@/data/trips'

interface PortalViewProps {
  trips: TripRecord[]
  onOpenTrip: (trip: TripRecord, triggerEl?: HTMLElement | null) => void
  onOpenLightbox: (index: number) => void
  onCopyText: (label: string, text: string) => void
}

export function PortalView({
  trips,
  onOpenTrip,
  onOpenLightbox,
  onCopyText,
}: PortalViewProps) {
  const featured = trips[0]

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-8 px-4 pt-6 pb-16 sm:px-6">
      {/* Cinematic Liquid Glass Hero Stage — real photography directly behind WebGL2 GlassCard & GlassActionButton */}
      <section className="relative overflow-hidden rounded-[36px] border border-[var(--hairline-strong)] shadow-2xl">
        <img
          src={assetUrl(featured.cover)}
          alt={featured.title}
          className="absolute inset-0 size-full object-cover object-center scale-[1.02]"
        />
        {/* Layered spatial scrim for effortless legibility while preserving vivid colour behind the glass */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-black/78 via-black/38 to-sky-950/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/72"
        />

        <div className="relative z-10 grid gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:items-end lg:p-12">
          {/* Left Hero Editorial Copy */}
          <div className="flex flex-col gap-5 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur-md">
                <HugeiconsIcon icon={Calendar03Icon} className="size-3.5" />
                {featured.dates}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur-md">
                <HugeiconsIcon icon={Shield01Icon} className="size-3.5 text-emerald-300" />
                小红书非广告帖 &amp; 评论区实测复核
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
                {featured.title}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                {featured.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {featured.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/18 bg-black/28 px-3 py-1 text-xs font-medium text-white/90"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Single primary GlassActionButton on the Portal screen */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <GlassActionButton
                size="lg"
                material="tinted"
                className="bg-sky-500 text-white"
                onAction={async () => {
                  await new Promise((r) => setTimeout(r, 140))
                  onOpenTrip(featured)
                }}
              >
                进入全景实景路线
              </GlassActionButton>

              <GlassButton
                size="lg"
                icon={<HugeiconsIcon icon={Camera01Icon} />}
                onClick={() => onOpenLightbox(0)}
              >
                预览 9 张实景
              </GlassButton>
            </div>
          </div>

          {/* Right Floating Spatial GlassCard Widgets (theme-adaptive ink so light & dark frosted glass stay crisp) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <GlassCard className="flex min-h-44 flex-col justify-between p-5 text-[var(--ink)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  老君山金顶
                </span>
                <HugeiconsIcon
                  icon={Compass01Icon}
                  className="size-4 text-sky-600 dark:text-sky-400"
                />
              </div>
              <div>
                <div className="text-4xl font-light tracking-tight tabular-nums text-[var(--ink)]">
                  2,217m
                </div>
                <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                  17:50 亮灯 · 18:10 / 18:20 两场投影秀
                </p>
              </div>
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                {featured.days} 天 {featured.nights} 晚 · 全程无牛肉
              </div>
            </GlassCard>

            <GlassCard className="flex min-h-44 flex-col justify-between p-5 text-[var(--ink)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
                  行程动线
                </span>
                <HugeiconsIcon
                  icon={Route01Icon}
                  className="size-4 text-emerald-600 dark:text-emerald-400"
                />
              </div>
              <div className="space-y-1.5">
                <div className="text-lg font-semibold leading-snug text-[var(--ink)]">
                  洛阳 → 老君山 → 郑州 → 少林寺
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">
                  19 个实景站点 · 含点对点车程与高铁衔接
                </p>
              </div>
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">
                附 1 分 57 秒配音视频导览
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Live Real-Photo Gallery Strip */}
      <section aria-label="实景摄影精选" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[var(--ink)]">
              实景风光图集
            </h2>
            <p className="text-xs text-[var(--ink-muted)]">
              全部为无水印实地风光照片，点击任意画面以磨砂玻璃灯箱放大浏览
            </p>
          </div>
          <GlassButton
            size="sm"
            icon={<HugeiconsIcon icon={Camera01Icon} />}
            onClick={() => onOpenLightbox(0)}
          >
            全部 {featured.gallery.length} 张
          </GlassButton>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {featured.gallery.slice(0, 5).map((item, idx) => (
            <button
              key={item.src}
              type="button"
              onClick={() => onOpenLightbox(idx)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)] text-left transition-transform duration-300 hover:-translate-y-0.5"
            >
              <img
                src={assetUrl(item.src)}
                alt={item.caption}
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/78 via-black/35 to-transparent p-3 pt-8">
                <p className="line-clamp-1 text-xs font-medium text-white">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Trip Dossier Grid (Apple-native plain panels with glass controls) */}
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        {trips.map((trip) => (
          <article key={trip.id} className="apple-panel flex flex-col justify-between gap-5 rounded-[28px] p-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/12 px-3 py-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
                  已实测核验 · {trip.days}D{trip.nights}N
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)]">{trip.dates}</span>
              </div>

              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[var(--ink)]">
                  {trip.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">{trip.route}</p>
              </div>

              <ul className="space-y-2.5">
                {trip.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13px]"
                  >
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sky-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-4">
              <div className="text-xs text-[var(--ink-muted)]">
                出发地：{trip.origin} · 目的地：{trip.destinations.join(' / ')}
              </div>
              <div className="flex items-center gap-2">
                <GlassButton
                  size="md"
                  icon={<HugeiconsIcon icon={Copy01Icon} />}
                  onClick={() =>
                    onCopyText(
                      '行程概览',
                      `${trip.title}\n${trip.dates}\n${trip.route}\n${trip.flights.outbound}\n${trip.flights.inbound}`
                    )
                  }
                >
                  复制速览
                </GlassButton>
                <GlassButton
                  size="md"
                  material="tinted"
                  className="bg-sky-600 text-white"
                  onClick={() => onOpenTrip(trip)}
                >
                  打开详情
                </GlassButton>
              </div>
            </div>
          </article>
        ))}

        {/* Flights & Lodging Compact Reference Panel */}
        <aside className="apple-panel flex flex-col gap-5 rounded-[28px] p-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <HugeiconsIcon icon={Airplane01Icon} className="size-4 text-sky-500" />
              往返直飞航班
            </div>
            <div className="space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)] p-3">
                {featured.flights.outbound}
              </div>
              <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)] p-3">
                {featured.flights.inbound}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <HugeiconsIcon icon={Building03Icon} className="size-4 text-emerald-500" />
              三晚住宿安排（华住会优先）
            </div>
            <div className="space-y-2.5">
              {featured.hotels.map((h) => (
                <div
                  key={h.day}
                  className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-subtle)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ink)]">
                      {h.day} · {h.name}
                    </span>
                    <span className="shrink-0 text-[11px] font-medium text-sky-600 dark:text-sky-400">
                      {h.price}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">{h.note}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </main>
  )
}
