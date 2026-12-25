import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Menu01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { Button, SegmentedControl } from '@/components/ui'

interface TopBarProps {
  view: 'portal' | 'trip'
  tripShortTitle: string
  activeDay: string
  onDayChange: (day: string) => void
  onBackHome: () => void
  onOpenMenu: () => void
  onOpenSearch: () => void
}

const DAY_TABS = [
  { value: 'all', label: '全部' },
  { value: 'd1', label: 'D1' },
  { value: 'd2', label: 'D2' },
  { value: 'd3', label: 'D3' },
  { value: 'd4', label: 'D4' },
]

export function TopBar({
  view,
  tripShortTitle,
  activeDay,
  onDayChange,
  onBackHome,
  onOpenMenu,
  onOpenSearch,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--pd-color-border)] bg-[var(--pd-color-bg)]/95">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="打开导航菜单"
            className="lg:hidden"
            onClick={onOpenMenu}
            iconStart={<HugeiconsIcon icon={Menu01Icon} aria-hidden="true" />}
          />

          {/* Breadcrumb Trail — purely typographic hierarchy */}
          <nav aria-label="面包屑导航" className="flex min-w-0 items-center gap-1.5 text-sm">
            {view === 'trip' ? (
              <>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="shrink-0 cursor-pointer text-[var(--pd-color-ink-muted)] transition-colors duration-150 hover:text-[var(--pd-color-ink)] max-sm:min-h-11 max-sm:px-1"
                >
                  Travel Trails
                </button>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="size-3.5 shrink-0 text-[var(--pd-color-ink-muted)]"
                  aria-hidden="true"
                />
                <span className="truncate font-medium text-[var(--pd-color-ink)]">
                  {tripShortTitle}
                </span>
              </>
            ) : (
              <>
                <span className="text-[var(--pd-color-ink-muted)]">Travel Trails</span>
                <HugeiconsIcon
                  icon={ArrowRight01Icon}
                  className="size-3.5 shrink-0 text-[var(--pd-color-ink-muted)]"
                  aria-hidden="true"
                />
                <span className="font-medium text-[var(--pd-color-ink)]">行程总览</span>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="icon"
            aria-label="快速搜索"
            className="lg:hidden"
            onClick={onOpenSearch}
            iconStart={<HugeiconsIcon icon={Search01Icon} aria-hidden="true" />}
          />
        </div>

        {view === 'trip' && (
          <div className="order-3 flex w-full overflow-x-auto pb-0.5 sm:order-none sm:w-auto sm:overflow-visible sm:pb-0 thin-scroll">
            <SegmentedControl
              compact
              value={activeDay}
              options={DAY_TABS}
              onValueChange={onDayChange}
              aria-label="按天筛选行程"
            />
          </div>
        )}
      </div>
    </header>
  )
}
