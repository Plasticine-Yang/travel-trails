import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, Camera01Icon } from '@hugeicons/core-free-icons'
import { Badge, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { assetUrl, type TripRecord } from '@/data/trips'

interface PortalViewProps {
  trips: TripRecord[]
  onOpenTrip: (trip: TripRecord) => void
  onOpenLightbox: (index: number) => void
}

export function PortalView({
  trips,
  onOpenTrip,
  onOpenLightbox,
}: PortalViewProps) {
  const featured = trips[0]
  const totalKm = Math.round(featured.mapLegs.reduce((sum, leg) => sum + leg.distanceKm, 0))

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-col gap-12 px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero Header + Typographic Stat Blocks (no card chrome) */}
      <section aria-labelledby="featured-trip-title" className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <h1
            id="featured-trip-title"
            className="max-w-[26ch] text-[30px] leading-[1.1] font-semibold tracking-[-0.05em] text-[var(--pd-color-ink)] sm:text-[36px] lg:text-[48px]"
          >
            {featured.title}
          </h1>

          <p className="max-w-[68ch] text-base leading-6 text-[var(--pd-color-ink-muted)]">
            {featured.summary}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button
              id="open-featured-trip"
              variant="primary"
              size="lg"
              iconEnd={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
              onClick={() => onOpenTrip(featured)}
            >
              查看完整路线
            </Button>
            <Button
              variant="outline"
              size="lg"
              iconStart={<HugeiconsIcon icon={Camera01Icon} aria-hidden="true" />}
              onClick={() => onOpenLightbox(0)}
            >
              查看沿途实景 ({featured.gallery.length})
            </Button>
          </div>
        </div>

        {/* Stat Blocks — typographic scale alone, zero card chrome */}
        <div className="grid grid-cols-2 gap-6 border-y border-[var(--pd-color-border)] py-5 lg:grid-cols-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs leading-4 font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
              行程天数
            </span>
            <span className="text-[30px] leading-[1.2] font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)]">
              {featured.days}天{featured.nights}晚
            </span>
            <span className="text-sm leading-5 text-[var(--pd-color-ink-muted)] tabular-nums">
              {featured.dates}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs leading-4 font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
              陆路里程
            </span>
            <span className="text-[30px] leading-[1.2] font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)]">
              ~{totalKm} km
            </span>
            <span className="text-sm leading-5 text-[var(--pd-color-ink-muted)] tabular-nums">
              共 {featured.mapLegs.length} 段衔接
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs leading-4 font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
              行程节点
            </span>
            <span className="text-[30px] leading-[1.2] font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)]">
              {featured.mapNodes.length} 站
            </span>
            <span className="text-sm leading-5 text-[var(--pd-color-ink-muted)]">
              {featured.destinations.join(' · ')}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-xs leading-4 font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
              行李寄存
            </span>
            <span className="text-[30px] leading-[1.2] font-semibold tracking-[-0.025em] tabular-nums text-[var(--pd-color-ink)]">
              {featured.luggagePoints.length} 处
            </span>
            <span className="text-sm leading-5 text-[var(--pd-color-ink-muted)]">
              {featured.tickets.length} 项票务预约
            </span>
          </div>
        </div>
      </section>

      {/* Card 1 — Itinerary Overview & Cover Photo */}
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] text-[var(--pd-color-ink)]">
            行程概要
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {featured.tags.map((tag) => (
              <Badge key={tag} variant="soft">
                {tag}
              </Badge>
            ))}
          </div>
        </CardHeader>

        <CardBody className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <ol className="divide-y divide-[var(--pd-color-border)] border-y border-[var(--pd-color-border)]">
            {featured.highlights.map((item, idx) => {
              const colonIdx = item.indexOf('：')
              const dayTag = colonIdx > 0 ? item.slice(0, colonIdx) : `D${idx + 1}`
              const body = colonIdx > 0 ? item.slice(colonIdx + 1) : item
              return (
                <li
                  key={item}
                  className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[56px_minmax(0,1fr)] sm:items-start sm:gap-4"
                >
                  <Badge variant="solid" className="w-fit font-mono">
                    {dayTag}
                  </Badge>
                  <p className="text-sm leading-5 text-[var(--pd-color-ink)]">{body}</p>
                </li>
              )
            })}
          </ol>

          <figure className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => onOpenLightbox(0)}
              className="group block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[var(--pd-radius-nested)] border border-[var(--pd-color-border)] bg-[var(--pd-color-bg)] text-left"
            >
              <img
                src={assetUrl(featured.cover)}
                alt={featured.gallery[0]?.caption ?? featured.title}
                className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </button>
            <figcaption className="flex flex-col gap-1 text-xs leading-4 text-[var(--pd-color-ink-muted)]">
              <span className="font-medium text-[var(--pd-color-ink)]">
                {featured.gallery[0]?.caption}
              </span>
              <span className="tabular-nums">{featured.route}</span>
            </figcaption>
          </figure>
        </CardBody>
      </Card>

      {/* Card 2 — Flights & Lodging */}
      <Card>
        <div className="grid divide-y divide-[var(--pd-color-border)] md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="flex flex-col">
            <CardHeader className="rounded-tr-[var(--pd-radius-lg)] md:rounded-tr-none">
              <h2 className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] text-[var(--pd-color-ink)]">
                往返航班
              </h2>
            </CardHeader>
            <CardBody className="flex-1">
              <dl className="divide-y divide-[var(--pd-color-border)]">
                <div className="pb-4">
                  <dt className="flex items-center gap-2">
                    <Badge variant="outline">去程</Badge>
                    <span className="text-xs text-[var(--pd-color-ink-muted)]">12.31 早班</span>
                  </dt>
                  <dd className="mt-2 text-sm leading-5 tabular-nums text-[var(--pd-color-ink)]">
                    {featured.flights.outbound.replace(/^去程\s*/, '')}
                  </dd>
                </div>
                <div className="pt-4">
                  <dt className="flex items-center gap-2">
                    <Badge variant="outline">回程</Badge>
                    <span className="text-xs text-[var(--pd-color-ink-muted)]">01.03 晚班</span>
                  </dt>
                  <dd className="mt-2 text-sm leading-5 tabular-nums text-[var(--pd-color-ink)]">
                    {featured.flights.inbound.replace(/^回程\s*/, '')}
                  </dd>
                </div>
              </dl>
            </CardBody>
          </div>

          <div className="flex flex-col">
            <CardHeader className="rounded-t-none md:rounded-tr-[var(--pd-radius-lg)]">
              <h2 className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] text-[var(--pd-color-ink)]">
                三晚住宿
              </h2>
            </CardHeader>
            <CardBody className="flex-1">
              <ul className="divide-y divide-[var(--pd-color-border)]">
                {featured.hotels.map((h) => (
                  <li key={h.day} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="inline-flex min-w-0 items-center gap-2 text-sm font-medium text-[var(--pd-color-ink)]">
                        <Badge variant="soft" className="font-mono">
                          {h.day}
                        </Badge>
                        <span>{h.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-[var(--pd-color-ink-muted)]">
                        {h.price}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-5 text-[var(--pd-color-ink-muted)]">
                      {h.note}
                    </p>
                  </li>
                ))}
              </ul>
            </CardBody>
          </div>
        </div>
      </Card>

      {/* Card 3 — Field Photography Specimens */}
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[24px] leading-[1.33] font-semibold tracking-[-0.025em] text-[var(--pd-color-ink)]">
            沿途实景参考
          </h2>
          <Button
            variant="secondary"
            size="sm"
            iconEnd={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
            onClick={() => onOpenLightbox(0)}
          >
            浏览全部 {featured.gallery.length} 张
          </Button>
        </CardHeader>

        <CardBody>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.gallery.slice(1, 5).map((item, idx) => (
              <button
                key={item.src}
                type="button"
                onClick={() => onOpenLightbox(idx + 1)}
                className="group flex cursor-pointer flex-col gap-2 text-left"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[var(--pd-radius-nested)] border border-[var(--pd-color-border)] bg-[var(--pd-color-bg)]">
                  <img
                    src={assetUrl(item.src)}
                    alt={item.caption}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <span className="line-clamp-1 text-sm leading-5 font-medium text-[var(--pd-color-ink)]">
                  {item.caption.split(' · ')[0]}
                </span>
              </button>
            ))}
          </div>
        </CardBody>
      </Card>
    </main>
  )
}
