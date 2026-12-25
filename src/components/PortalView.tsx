import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, Camera01Icon } from '@hugeicons/core-free-icons'
import { HeroPaperMascot } from '@/components/CartoonMascot'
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
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-[40px] px-3 py-4 sm:px-8 sm:py-8">
      {/* Screen 1 — Full-bleed Poster Hero Stage on Lilac Shadow */}
      <section
        aria-labelledby="featured-trip-title"
        className="fp-card relative overflow-hidden border-2 border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)] px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14"
      >
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
          <div className="flex flex-col items-start gap-6">
            <h1
              id="featured-trip-title"
              className="fp-display flex flex-col gap-2 font-black tracking-[0.02em]"
            >
              <span className="flex flex-wrap items-baseline gap-x-4 text-[clamp(62px,13vw,184px)] leading-[0.82]">
                <span className="text-[var(--pd-color-accent)]">HENAN</span>
                <span className="text-[var(--pd-color-buttery)]">4D3N</span>
              </span>
              <span className="max-w-[20ch] text-[clamp(24px,3.3vw,42px)] leading-[1.15] font-extrabold text-[var(--pd-color-ink-on-dark)]">
                {featured.title}
              </span>
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                id="open-featured-trip"
                variant="gate"
                size="lg"
                iconEnd={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
                onClick={() => onOpenTrip(featured)}
              >
                查看完整路线
              </Button>
              <Button
                variant="outlined"
                size="lg"
                iconStart={<HugeiconsIcon icon={Camera01Icon} aria-hidden="true" />}
                onClick={() => onOpenLightbox(0)}
              >
                沿途实景 ({featured.gallery.length})
              </Button>
            </div>

            <Button
              variant="link"
              onClick={() => {
                document.getElementById('portal-overview')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              {featured.dates} · {featured.origin}往返 · 华住会优先
            </Button>
          </div>

          <div className="flex items-center justify-center lg:justify-end">
            <HeroPaperMascot className="h-auto w-[min(220px,65vw)] sm:w-[270px] lg:w-[340px]" />
          </div>
        </div>
      </section>

      {/* Row 2 — Loose 2-col: 1 Matcha Cream Confetti Card + 1 Bone White Dark Text Card */}
      <section className="grid gap-[20px] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-[40px]">
        <Card tone="matcha" className="flex flex-col justify-between gap-6 p-[17px] sm:p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="stamp">TRIP SNAPSHOT</Badge>
              {featured.tags.map((tag) => (
                <Badge key={tag} variant="ink">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-5 pt-2">
              <div className="flex flex-col gap-1">
                <span className="fp-mono text-xs leading-none font-semibold text-[var(--pd-color-ink)]">
                  行程天数
                </span>
                <span className="fp-display text-[clamp(36px,4.5vw,56px)] leading-[0.9] font-black tabular-nums text-[var(--pd-color-ink-pure)]">
                  {featured.days}D{featured.nights}N
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="fp-mono text-xs leading-none font-semibold text-[var(--pd-color-ink)]">
                  陆路里程
                </span>
                <span className="fp-display text-[clamp(36px,4.5vw,56px)] leading-[0.9] font-black tabular-nums text-[var(--pd-color-ink-pure)]">
                  ~{totalKm}km
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="fp-mono text-xs leading-none font-semibold text-[var(--pd-color-ink)]">
                  行程节点
                </span>
                <span className="fp-display text-[clamp(36px,4.5vw,56px)] leading-[0.9] font-black tabular-nums text-[var(--pd-color-ink-pure)]">
                  {featured.mapNodes.length}站
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="fp-mono text-xs leading-none font-semibold text-[var(--pd-color-ink)]">
                  寄存 / 票务
                </span>
                <span className="fp-display text-[clamp(36px,4.5vw,56px)] leading-[0.9] font-black tabular-nums text-[var(--pd-color-ink-pure)]">
                  {featured.luggagePoints.length}/{featured.tickets.length}
                </span>
              </div>
            </div>
          </div>

          <p className="max-w-[44ch] border-t-[1.5px] border-[var(--pd-color-ink)] pt-4 text-[15px] leading-[1.55] text-[var(--pd-color-ink)]">
            {featured.summary}
          </p>
        </Card>

        <Card id="portal-overview" tone="bone" className="scroll-mt-6">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="fp-display text-[28px] leading-[0.95] font-black tracking-[0.02em] text-[var(--pd-color-ink-pure)] sm:text-[34px]">
              四天路线亮点
            </h2>
            <Badge variant="stamp">{featured.mapLegs.length} 段衔接</Badge>
          </CardHeader>
          <CardBody>
            <ol className="divide-y-[1.5px] divide-[var(--pd-color-ink)]/20">
              {featured.highlights.map((item, idx) => {
                const colonIdx = item.indexOf('：')
                const dayTag = colonIdx > 0 ? item.slice(0, colonIdx) : `D${idx + 1}`
                const body = colonIdx > 0 ? item.slice(colonIdx + 1) : item
                return (
                  <li
                    key={item}
                    className="grid grid-cols-1 gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[64px_minmax(0,1fr)] sm:items-start sm:gap-3"
                  >
                    <Badge variant="yellow" className="w-fit">
                      {dayTag}
                    </Badge>
                    <p className="max-w-[46ch] text-[15px] leading-[1.5] text-[var(--pd-color-ink)]">
                      {body}
                    </p>
                  </li>
                )
              })}
            </ol>
          </CardBody>
        </Card>
      </section>

      {/* Row 3 — Loose 2-col: 1 Bone White Dark Text Card + 1 Bubblegum Pink Confetti Card */}
      <section className="grid gap-[20px] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-[40px]">
        <Card tone="bone">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="fp-display text-[28px] leading-[0.95] font-black tracking-[0.02em] text-[var(--pd-color-ink-pure)] sm:text-[34px]">
              往返航班
            </h2>
            <Badge variant="stamp">{featured.origin} ↔ 河南</Badge>
          </CardHeader>
          <CardBody>
            <dl className="divide-y-[1.5px] divide-[var(--pd-color-ink)]/20">
              <div className="pb-4">
                <dt className="flex items-center gap-2">
                  <Badge variant="ink">去程</Badge>
                  <span className="fp-mono text-xs leading-none text-[var(--pd-color-ink-secondary)]">
                    12.31 早班
                  </span>
                </dt>
                <dd className="mt-2.5 max-w-[44ch] text-[15px] leading-[1.5] font-medium tabular-nums text-[var(--pd-color-ink)]">
                  {featured.flights.outbound.replace(/^去程\s*/, '')}
                </dd>
              </div>
              <div className="pt-4">
                <dt className="flex items-center gap-2">
                  <Badge variant="ink">回程</Badge>
                  <span className="fp-mono text-xs leading-none text-[var(--pd-color-ink-secondary)]">
                    01.03 晚班
                  </span>
                </dt>
                <dd className="mt-2.5 max-w-[44ch] text-[15px] leading-[1.5] font-medium tabular-nums text-[var(--pd-color-ink)]">
                  {featured.flights.inbound.replace(/^回程\s*/, '')}
                </dd>
              </div>
            </dl>
          </CardBody>
        </Card>

        <Card tone="pink">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="fp-display text-[28px] leading-[0.95] font-black tracking-[0.02em] text-[var(--pd-color-ink-pure)] sm:text-[34px]">
              三晚住宿
            </h2>
            <Badge variant="stamp">STAY</Badge>
          </CardHeader>
          <CardBody>
            <ul className="divide-y-[1.5px] divide-[var(--pd-color-ink)]/25">
              {featured.hotels.map((h) => (
                <li key={h.day} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-2 text-[15px] font-bold text-[var(--pd-color-ink-pure)]">
                      <Badge variant="ink">{h.day}</Badge>
                      <span>{h.name}</span>
                    </span>
                    <span className="fp-mono shrink-0 text-xs font-semibold tabular-nums text-[var(--pd-color-ink)]">
                      {h.price}
                    </span>
                  </div>
                  <p className="mt-2 max-w-[46ch] text-[14px] leading-[1.5] text-[var(--pd-color-ink)]">
                    {h.note}
                  </p>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </section>

      {/* Row 4 — Field Photography Gallery Card */}
      <Card tone="bone">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="fp-display text-[28px] leading-[0.95] font-black tracking-[0.02em] text-[var(--pd-color-ink-pure)] sm:text-[34px]">
            沿途实景参考
          </h2>
          <Button
            variant="ink-outline"
            size="sm"
            iconEnd={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
            onClick={() => onOpenLightbox(0)}
          >
            浏览全部 {featured.gallery.length} 张
          </Button>
        </CardHeader>
        <CardBody className="space-y-5">
          <div className="grid grid-cols-1 gap-[17px] sm:grid-cols-2 lg:grid-cols-4">
            {featured.gallery.slice(0, 4).map((item, idx) => (
              <button
                key={item.src}
                type="button"
                onClick={() => onOpenLightbox(idx)}
                className="group flex cursor-pointer flex-col gap-2 text-left"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[var(--pd-radius-md)] border-2 border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)]">
                  <img
                    src={assetUrl(item.src)}
                    alt={item.caption}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <span className="line-clamp-1 text-sm leading-5 font-bold text-[var(--pd-color-ink)]">
                  {item.caption.split(' · ')[0]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-[var(--pd-color-ink)]/20 pt-4">
            <span className="fp-mono text-xs leading-4 text-[var(--pd-color-ink-secondary)]">
              {featured.route}
            </span>
            <Button
              variant="gate"
              size="md"
              iconEnd={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden="true" />}
              onClick={() => onOpenTrip(featured)}
            >
              进入交互路线图与票务清单
            </Button>
          </div>
        </CardBody>
      </Card>
    </main>
  )
}
