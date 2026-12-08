import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, Camera01Icon, Copy01Icon } from '@hugeicons/core-free-icons'
import { GlassActionButton, GlassButton } from '@/components/liquid-glass'
import { assetUrl, type TripRecord } from '@/data/trips'

interface PortalViewProps {
  trips: TripRecord[]
  onOpenTrip: (trip: TripRecord) => void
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
    <main className="mx-auto flex w-full max-w-[920px] flex-col gap-12 px-5 py-10 sm:gap-16 sm:py-16">
      {/* Primary Editorial Feature — single visual anchor + restrained Liquid Glass action controls */}
      <section aria-labelledby="featured-trip-title" className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <p className="text-sm font-medium tabular-nums text-[var(--pd-color-ink-muted)]">
            {featured.dates} · {featured.days} 天 {featured.nights} 晚 · {featured.origin}出发
          </p>

          <h1
            id="featured-trip-title"
            className="text-[clamp(1.85rem,4.2vw,2.75rem)] font-semibold leading-[1.18] tracking-tight text-[var(--pd-color-ink)]"
          >
            {featured.title}
          </h1>

          <p className="max-w-[66ch] text-base leading-[1.7] text-[var(--pd-color-ink-muted)]">
            {featured.summary}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <GlassActionButton
              size="lg"
              material="tinted"
              className="bg-[var(--pd-color-accent)] text-[var(--pd-color-accent-ink)]"
              onAction={async () => {
                await new Promise((r) => setTimeout(r, 120))
                onOpenTrip(featured)
              }}
            >
              查看完整路线
            </GlassActionButton>

            <GlassButton
              size="lg"
              icon={<HugeiconsIcon icon={Camera01Icon} aria-hidden="true" />}
              onClick={() => onOpenLightbox(0)}
            >
              实景图集 ({featured.gallery.length})
            </GlassButton>

            <GlassButton
              size="lg"
              icon={<HugeiconsIcon icon={Copy01Icon} aria-hidden="true" />}
              onClick={() =>
                onCopyText(
                  '行程概览',
                  `${featured.title}\n${featured.dates}\n${featured.route}\n${featured.flights.outbound}\n${featured.flights.inbound}`
                )
              }
            >
              复制速览
            </GlassButton>
          </div>
        </div>

        {/* Unobstructed cover photograph */}
        <figure className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onOpenLightbox(0)}
            className="group relative aspect-[16/9] w-full overflow-hidden rounded-[var(--pd-radius-lg)] bg-[var(--pd-color-surface)] text-left"
          >
            <img
              src={assetUrl(featured.cover)}
              alt={featured.gallery[0]?.caption ?? featured.title}
              className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
          <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--pd-color-ink-muted)]">
            <span>{featured.gallery[0]?.caption}</span>
            <span className="tabular-nums">{featured.route}</span>
          </figcaption>
        </figure>
      </section>

      {/* Four-day outline — pure editorial hairline list */}
      <section aria-labelledby="outline-heading" className="border-t border-[var(--pd-color-border)] pt-8">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="outline-heading" className="text-lg font-semibold tracking-tight text-[var(--pd-color-ink)]">
            行程概要
          </h2>
          <span className="text-xs text-[var(--pd-color-ink-muted)]">
            {featured.tags.join(' · ')}
          </span>
        </div>

        <ol className="divide-y divide-[var(--pd-color-border)] border-t border-[var(--pd-color-border)]">
          {featured.highlights.map((item, idx) => {
            const colonIdx = item.indexOf('：')
            const dayTag = colonIdx > 0 ? item.slice(0, colonIdx) : `D${idx + 1}`
            const body = colonIdx > 0 ? item.slice(colonIdx + 1) : item
            return (
              <li
                key={item}
                className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-[72px_minmax(0,1fr)] sm:items-baseline sm:gap-6"
              >
                <span className="font-mono text-xs font-semibold tracking-wider text-[var(--pd-color-accent)] tabular-nums">
                  {dayTag}
                </span>
                <p className="text-sm leading-relaxed text-[var(--pd-color-ink)]">{body}</p>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Flights & Lodging — clean two-column reference separated by hairlines */}
      <section
        aria-labelledby="logistics-heading"
        className="grid gap-10 border-t border-[var(--pd-color-border)] pt-8 md:grid-cols-2 md:gap-12"
      >
        <div>
          <h2 id="logistics-heading" className="mb-4 text-lg font-semibold tracking-tight text-[var(--pd-color-ink)]">
            往返航班
          </h2>
          <dl className="divide-y divide-[var(--pd-color-border)] border-t border-[var(--pd-color-border)] text-sm">
            <div className="py-3.5">
              <dt className="text-xs font-medium text-[var(--pd-color-ink-muted)]">去程</dt>
              <dd className="mt-1 leading-relaxed text-[var(--pd-color-ink)] tabular-nums">
                {featured.flights.outbound.replace(/^去程\s*/, '')}
              </dd>
            </div>
            <div className="py-3.5">
              <dt className="text-xs font-medium text-[var(--pd-color-ink-muted)]">回程</dt>
              <dd className="mt-1 leading-relaxed text-[var(--pd-color-ink)] tabular-nums">
                {featured.flights.inbound.replace(/^回程\s*/, '')}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h2 className="mb-4 text-lg font-semibold tracking-tight text-[var(--pd-color-ink)]">
            三晚住宿
          </h2>
          <ul className="divide-y divide-[var(--pd-color-border)] border-t border-[var(--pd-color-border)]">
            {featured.hotels.map((h) => (
              <li key={h.day} className="py-3.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-[var(--pd-color-ink)]">
                    <span className="mr-2 font-mono text-xs text-[var(--pd-color-accent)]">
                      {h.day}
                    </span>
                    {h.name}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-[var(--pd-color-ink-muted)]">
                    {h.price}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--pd-color-ink-muted)]">
                  {h.note}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Clean Photo Strip */}
      <section aria-labelledby="gallery-heading" className="border-t border-[var(--pd-color-border)] pt-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="gallery-heading" className="text-lg font-semibold tracking-tight text-[var(--pd-color-ink)]">
            沿途实景
          </h2>
          <button
            type="button"
            onClick={() => onOpenLightbox(0)}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[var(--pd-color-accent)] hover:underline"
          >
            <span className="tabular-nums">查看全部 {featured.gallery.length} 张</span>
            <HugeiconsIcon icon={ArrowRight02Icon} className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {featured.gallery.slice(1, 5).map((item, idx) => (
            <button
              key={item.src}
              type="button"
              onClick={() => onOpenLightbox(idx + 1)}
              className="group flex flex-col gap-2 text-left"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[var(--pd-radius-md)] bg-[var(--pd-color-surface)]">
                <img
                  src={assetUrl(item.src)}
                  alt={item.caption}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <span className="line-clamp-1 text-xs text-[var(--pd-color-ink-muted)] group-hover:text-[var(--pd-color-ink)]">
                {item.caption.split(' · ')[0]}
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  )
}
