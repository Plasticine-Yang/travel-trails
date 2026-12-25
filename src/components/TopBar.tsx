import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft02Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { Button, SegmentedControl } from '@/components/ui'

interface TopBarProps {
  view: 'portal' | 'trip'
  activeDay: string
  onDayChange: (day: string) => void
  onBackHome: () => void
  onOpenSearch: () => void
  onJumpSection: (sectionId: string) => void
  onOpenLuggage: () => void
}

const DAY_TABS = [
  { value: 'all', label: '全部' },
  { value: 'd1', label: 'D1' },
  { value: 'd2', label: 'D2' },
  { value: 'd3', label: 'D3' },
  { value: 'd4', label: 'D4' },
]

const JUMP_ITEMS = [
  { id: 'map-section', label: '路线图' },
  { id: 'timeline-section', label: '时间轴' },
  { id: 'calendar-section', label: '日历' },
  { id: 'tickets-section', label: '清单' },
]

export function TopBar({
  view,
  activeDay,
  onDayChange,
  onBackHome,
  onOpenSearch,
  onJumpSection,
  onOpenLuggage,
}: TopBarProps) {
  return (
    <header className="w-full bg-[var(--pd-color-bg)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-3 py-[17px] sm:px-8">
        {/* Minimal centered Brand Wordmark bar */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex items-center justify-start">
            {view === 'trip' ? (
              <Button
                variant="gate"
                size="sm"
                iconStart={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden="true" />}
                onClick={onBackHome}
              >
                <span className="hidden sm:inline">返回总览</span>
                <span className="sm:hidden">总览</span>
              </Button>
            ) : (
              <span className="fp-mono hidden text-xs leading-none font-semibold text-[var(--pd-color-ink-pure)] sm:inline">
                EDITION 2026
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="fp-display cursor-pointer rounded-[var(--pd-radius-md)] border-[1.5px] border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-stage-deep)] px-3.5 py-2 text-[22px] leading-[0.9] font-extrabold tracking-[0.02em] text-[var(--pd-color-accent)] transition-colors duration-150 hover:bg-[var(--pd-color-ink-pure)] max-sm:min-h-11 sm:px-5 sm:text-[30px]"
          >
            TRAVEL TRAILS
          </button>

          <div className="flex items-center justify-end">
            <Button
              variant="gate"
              size="sm"
              aria-label="快速搜索"
              onClick={onOpenSearch}
              iconStart={<HugeiconsIcon icon={Search01Icon} aria-hidden="true" />}
            >
              <span className="hidden sm:inline">搜索</span>
              <span className="fp-mono hidden text-xs font-normal sm:inline">⌘K</span>
            </Button>
          </div>
        </div>

        {/* Trip-view compact filter + jump strip */}
        {view === 'trip' && (
          <nav
            aria-label="行程视图切换"
            className="flex flex-wrap items-center justify-between gap-2.5 pt-1"
          >
            <div className="max-w-full overflow-x-auto thin-scroll">
              <SegmentedControl
                compact
                surface="lilac"
                value={activeDay}
                options={DAY_TABS}
                onValueChange={onDayChange}
                aria-label="按天筛选行程"
              />
            </div>

            <div className="flex max-w-full items-center gap-1.5 overflow-x-auto thin-scroll">
              {JUMP_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onJumpSection(item.id)}
                  className="fp-mono inline-flex h-9 shrink-0 cursor-pointer items-center rounded-[var(--pd-radius-full)] border-[1.5px] border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-surface)] px-3 text-xs font-semibold whitespace-nowrap text-[var(--pd-color-ink-pure)] transition-colors duration-150 hover:bg-[var(--pd-color-accent)] max-sm:min-h-11"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onOpenLuggage}
                className="fp-mono inline-flex h-9 shrink-0 cursor-pointer items-center rounded-[var(--pd-radius-full)] border-[1.5px] border-[var(--pd-color-ink-pure)] bg-[var(--pd-color-matcha)] px-3 text-xs font-semibold whitespace-nowrap text-[var(--pd-color-ink-pure)] transition-colors duration-150 hover:bg-[var(--pd-color-accent)] max-sm:min-h-11"
              >
                寄存点
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
