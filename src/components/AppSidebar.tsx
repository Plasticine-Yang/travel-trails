import { HugeiconsIcon } from '@hugeicons/react'
import {
  Calendar02Icon,
  Cancel01Icon,
  Clock01Icon,
  Home01Icon,
  Luggage01Icon,
  Route01Icon,
  Search01Icon,
  Ticket02Icon,
} from '@hugeicons/core-free-icons'
import { Badge, Button, Dialog } from '@/components/ui'
import type { TripRecord } from '@/data/trips'

interface AppSidebarProps {
  view: 'portal' | 'trip'
  trips: TripRecord[]
  currentTrip: TripRecord
  activeDay: string
  mobileOpen: boolean
  onCloseMobile: () => void
  onOpenPortal: () => void
  onOpenTrip: (slug: string) => void
  onDayChange: (day: string) => void
  onJumpSection: (sectionId: string) => void
  onOpenLuggage: () => void
  onOpenSearch: () => void
}

const DAY_FILTERS = [
  { value: 'all', label: '全部' },
  { value: 'd1', label: 'D1' },
  { value: 'd2', label: 'D2' },
  { value: 'd3', label: 'D3' },
  { value: 'd4', label: 'D4' },
]

function SidebarContent({
  view,
  trips,
  currentTrip,
  activeDay,
  onOpenPortal,
  onOpenTrip,
  onDayChange,
  onJumpSection,
  onOpenLuggage,
  onOpenSearch,
  onNavigateDone,
}: Omit<AppSidebarProps, 'mobileOpen' | 'onCloseMobile'> & { onNavigateDone?: () => void }) {
  const wrap = (fn: () => void) => () => {
    fn()
    onNavigateDone?.()
  }

  return (
    <div className="flex h-full flex-col gap-6 p-4">
      {/* Brand */}
      <div className="flex items-center justify-between gap-2 px-2 pt-1">
        <button
          type="button"
          onClick={wrap(onOpenPortal)}
          className="inline-flex cursor-pointer items-center gap-2.5 text-left"
        >
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-[var(--pd-radius-sm)] bg-[var(--pd-color-ink)] text-[var(--pd-color-accent-ink)]"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none">
              <path
                d="M5 17 C6 12, 11 13, 12.5 10 C14 7, 16 6.5, 19 6"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="5" cy="17" r="2" fill="currentColor" />
              <circle cx="19" cy="6" r="2" fill="currentColor" />
            </svg>
          </span>
          <span className="text-sm font-semibold tracking-[-0.025em] text-[var(--pd-color-ink)]">
            Travel Trails
          </span>
        </button>
      </div>

      {/* Search Trigger */}
      <button
        type="button"
        onClick={wrap(onOpenSearch)}
        aria-label="打开快速搜索（⌘K）"
        className="flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--pd-radius-md)] bg-[var(--pd-color-bg)] px-3 text-sm text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:bg-[var(--pd-color-border)]/60 hover:text-[var(--pd-color-ink)] max-sm:min-h-11"
      >
        <span className="inline-flex items-center gap-2">
          <HugeiconsIcon icon={Search01Icon} className="size-4 shrink-0" aria-hidden="true" />
          <span>搜索节点或票务</span>
        </span>
        <kbd className="rounded-[var(--pd-radius-sm)] border border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] px-1.5 py-0.5 font-mono text-xs leading-none text-[var(--pd-color-ink-muted)]">
          ⌘K
        </kbd>
      </button>

      {/* Primary Navigation */}
      <nav aria-label="主导航" className="flex flex-col gap-6 overflow-y-auto thin-scroll">
        <div className="space-y-1">
          <p className="px-2 pb-1 text-xs font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
            行程目录
          </p>
          <button
            type="button"
            onClick={wrap(onOpenPortal)}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-[var(--pd-radius-md)] px-2.5 py-2 text-left text-sm transition-colors duration-150 max-sm:min-h-11 ${
              view === 'portal'
                ? 'bg-[var(--pd-color-bg)] font-medium text-[var(--pd-color-ink)]'
                : 'text-[var(--pd-color-ink-muted)] hover:bg-[var(--pd-color-bg)] hover:text-[var(--pd-color-ink)]'
            }`}
          >
            <HugeiconsIcon icon={Home01Icon} className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">行程总览</span>
          </button>

          {trips.map((t) => {
            const active = view === 'trip' && currentTrip.slug === t.slug
            return (
              <button
                key={t.slug}
                type="button"
                onClick={wrap(() => onOpenTrip(t.slug))}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--pd-radius-md)] px-2.5 py-2 text-left text-sm transition-colors duration-150 max-sm:min-h-11 ${
                  active
                    ? 'bg-[var(--pd-color-bg)] font-medium text-[var(--pd-color-ink)]'
                    : 'text-[var(--pd-color-ink-muted)] hover:bg-[var(--pd-color-bg)] hover:text-[var(--pd-color-ink)]'
                }`}
              >
                <span className="inline-flex min-w-0 items-center gap-2.5">
                  <HugeiconsIcon icon={Route01Icon} className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t.shortTitle}</span>
                </span>
                <Badge variant={active ? 'solid' : 'outline'} className="font-mono">
                  {t.days}D
                </Badge>
              </button>
            )
          })}
        </div>

        {/* Trip sections */}
        {view === 'trip' && (
          <>
            <div className="space-y-1 border-t border-[var(--pd-color-border)] pt-5">
              <p className="px-2 pb-1 text-xs font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
                蓝图视图
              </p>
              <button
                type="button"
                onClick={wrap(() => onJumpSection('map-section'))}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-[var(--pd-radius-md)] px-2.5 py-2 text-left text-sm text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:bg-[var(--pd-color-bg)] hover:text-[var(--pd-color-ink)] max-sm:min-h-11"
              >
                <HugeiconsIcon icon={Route01Icon} className="size-4 shrink-0" aria-hidden="true" />
                <span>路线地图</span>
              </button>
              <button
                type="button"
                onClick={wrap(() => onJumpSection('timeline-section'))}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-[var(--pd-radius-md)] px-2.5 py-2 text-left text-sm text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:bg-[var(--pd-color-bg)] hover:text-[var(--pd-color-ink)] max-sm:min-h-11"
              >
                <HugeiconsIcon icon={Clock01Icon} className="size-4 shrink-0" aria-hidden="true" />
                <span>四天时间轴</span>
              </button>
              <button
                type="button"
                onClick={wrap(() => onJumpSection('calendar-section'))}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-[var(--pd-radius-md)] px-2.5 py-2 text-left text-sm text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:bg-[var(--pd-color-bg)] hover:text-[var(--pd-color-ink)] max-sm:min-h-11"
              >
                <HugeiconsIcon icon={Calendar02Icon} className="size-4 shrink-0" aria-hidden="true" />
                <span>购票日历</span>
              </button>
              <button
                type="button"
                onClick={wrap(() => onJumpSection('tickets-section'))}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--pd-radius-md)] px-2.5 py-2 text-left text-sm text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:bg-[var(--pd-color-bg)] hover:text-[var(--pd-color-ink)] max-sm:min-h-11"
              >
                <span className="inline-flex items-center gap-2.5">
                  <HugeiconsIcon icon={Ticket02Icon} className="size-4 shrink-0" aria-hidden="true" />
                  <span>购票清单</span>
                </span>
                <span className="font-mono text-xs tabular-nums">{currentTrip.tickets.length}</span>
              </button>
              <button
                type="button"
                onClick={wrap(onOpenLuggage)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--pd-radius-md)] px-2.5 py-2 text-left text-sm text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:bg-[var(--pd-color-bg)] hover:text-[var(--pd-color-ink)] max-sm:min-h-11"
              >
                <span className="inline-flex items-center gap-2.5">
                  <HugeiconsIcon icon={Luggage01Icon} className="size-4 shrink-0" aria-hidden="true" />
                  <span>行李寄存点</span>
                </span>
                <span className="font-mono text-xs tabular-nums">
                  {currentTrip.luggagePoints.length}
                </span>
              </button>
            </div>

            <div className="space-y-2 border-t border-[var(--pd-color-border)] pt-5">
              <p className="px-2 text-xs font-medium tracking-[0.05em] uppercase text-[var(--pd-color-ink-muted)]">
                按天筛选
              </p>
              <div className="flex flex-wrap gap-1 px-1">
                {DAY_FILTERS.map((opt) => {
                  const active = activeDay === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={wrap(() => onDayChange(opt.value))}
                      className={`h-8 cursor-pointer rounded-[var(--pd-radius-md)] px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 max-sm:min-h-11 ${
                        active
                          ? 'bg-[var(--pd-color-ink)] text-[var(--pd-color-accent-ink)]'
                          : 'border border-[var(--pd-color-border)] bg-[var(--pd-color-surface-raised)] text-[var(--pd-color-ink)] hover:bg-[var(--pd-color-bg)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </nav>

      {/* Bottom metadata */}
      <div className="mt-auto border-t border-[var(--pd-color-border)] px-2 pt-3 text-xs leading-5 text-[var(--pd-color-ink-muted)]">
        <p className="font-medium text-[var(--pd-color-ink)]">{currentTrip.dates}</p>
        <p className="tabular-nums">{currentTrip.origin}出发 · {currentTrip.days} 天 {currentTrip.nights} 晚</p>
      </div>
    </div>
  )
}

export function AppSidebar(props: AppSidebarProps) {
  return (
    <>
      {/* Desktop persistent Sidebar Surface */}
      <aside
        aria-label="侧栏导航"
        className="sticky top-0 hidden h-dvh w-[252px] shrink-0 border-r border-[var(--pd-color-border)] bg-[var(--pd-color-surface)] lg:flex lg:flex-col"
      >
        <SidebarContent {...props} />
      </aside>

      {/* Mobile drawer dialog */}
      <Dialog
        open={props.mobileOpen}
        onOpenChange={(next) => {
          if (!next) props.onCloseMobile()
        }}
        ariaLabelledBy="mobile-nav-title"
        className="m-0 mr-auto h-dvh max-h-dvh w-[min(19rem,calc(100%-2.5rem))] rounded-none rounded-r-[var(--pd-radius-lg)] bg-[var(--pd-color-surface)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--pd-color-border)] px-4 py-3">
          <h2 id="mobile-nav-title" className="text-sm font-semibold text-[var(--pd-color-ink)]">
            导航菜单
          </h2>
          <Button
            variant="ghost"
            size="icon"
            aria-label="关闭导航菜单"
            onClick={props.onCloseMobile}
            iconStart={<HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
          />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SidebarContent {...props} onNavigateDone={props.onCloseMobile} />
        </div>
      </Dialog>
    </>
  )
}
