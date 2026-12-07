import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  Copy01Icon,
  Image01Icon,
  Moon02Icon,
  Sun03Icon,
  Video01Icon,
} from '@hugeicons/core-free-icons'
import {
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassTabs,
} from '@/components/liquid-glass'

interface TopDockProps {
  view: 'portal' | 'trip'
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onBackHome: () => void
  activeDay: string
  onDayChange: (day: string) => void
  portalFilter: string
  onPortalFilterChange: (filter: string) => void
  onOpenGallery: () => void
  onScrollVideo: () => void
  onCopySummary: () => void
}

const DAY_TABS = [
  { value: 'all', label: '全景' },
  { value: 'd1', label: 'D1 洛阳' },
  { value: 'd2', label: 'D2 老君山' },
  { value: 'd3', label: 'D3 豫博' },
  { value: 'd4', label: 'D4 少林' },
]

const PORTAL_TABS = [
  { value: 'all', label: '全部路线' },
  { value: 'winter', label: '冰雪山岳' },
  { value: 'culture', label: '人文古迹' },
]

export function TopDock({
  view,
  theme,
  onToggleTheme,
  onBackHome,
  activeDay,
  onDayChange,
  portalFilter,
  onPortalFilterChange,
  onOpenGallery,
  onScrollVideo,
  onCopySummary,
}: TopDockProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--hairline)] bg-[var(--bg)]/72 backdrop-blur-2xl backdrop-saturate-150">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Leading: Brand or Back Button (all controls strictly 40px md height) */}
        <div className="flex items-center gap-2.5">
          {view === 'trip' ? (
            <GlassButton
              size="md"
              icon={<HugeiconsIcon icon={ArrowLeft02Icon} />}
              onClick={onBackHome}
            >
              行程总览
            </GlassButton>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-sm font-bold text-white shadow-sm">
                TT
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">
                  Travel Trails
                </span>
                <GlassBadge className="w-16 text-[11px] font-medium">2026</GlassBadge>
              </div>
            </div>
          )}
        </div>

        {/* Center: Primary Navigation Tabs (travelling WebGL2 magnifying lens) */}
        <div className="order-3 flex w-full justify-center overflow-x-auto thin-scroll sm:order-2 sm:w-auto">
          {view === 'trip' ? (
            <GlassTabs
              size="md"
              value={activeDay}
              onValueChange={onDayChange}
              options={DAY_TABS}
              aria-label="按天切换行程"
            />
          ) : (
            <GlassTabs
              size="md"
              value={portalFilter}
              onValueChange={onPortalFilterChange}
              options={PORTAL_TABS}
              aria-label="筛选旅行主题"
            />
          )}
        </div>

        {/* Trailing: Grouped utility actions + Theme switch (gap-2 = 8px minimum between separate glass controls) */}
        <div className="order-2 flex items-center gap-2 sm:order-3">
          {view === 'trip' && (
            <GlassButtonGroup size="md" material="clear" aria-label="行程工具">
              <GlassButtonGroupItem aria-label="定位到视频导览" onClick={onScrollVideo}>
                <HugeiconsIcon icon={Video01Icon} />
              </GlassButtonGroupItem>
              <GlassButtonGroupItem aria-label="打开实景图集" onClick={onOpenGallery}>
                <HugeiconsIcon icon={Image01Icon} />
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem aria-label="复制行程摘要" onClick={onCopySummary}>
                <HugeiconsIcon icon={Copy01Icon} />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          )}
          <GlassButton
            size="md"
            className="w-10 !px-0"
            aria-label={theme === 'dark' ? '切换浅色外观' : '切换深色外观'}
            icon={<HugeiconsIcon icon={theme === 'dark' ? Sun03Icon : Moon02Icon} />}
            onClick={onToggleTheme}
          />
        </div>
      </div>
    </header>
  )
}
