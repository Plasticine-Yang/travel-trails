import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowLeft02Icon,
  Moon02Icon,
  Sun03Icon,
} from '@hugeicons/core-free-icons'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'

interface TopDockProps {
  view: 'portal' | 'trip'
  theme: 'light' | 'dark'
  onToggleTheme: () => void
  onBackHome: () => void
  activeDay: string
  onDayChange: (day: string) => void
}

const DAY_TABS = [
  { value: 'all', label: '全部' },
  { value: 'd1', label: 'D1' },
  { value: 'd2', label: 'D2' },
  { value: 'd3', label: 'D3' },
  { value: 'd4', label: 'D4' },
]

export function TopDock({
  view,
  theme,
  onToggleTheme,
  onBackHome,
  activeDay,
  onDayChange,
}: TopDockProps) {
  const [hiddenOnMobile, setHiddenOnMobile] = useState(false)
  const lastScrollY = useRef(0)

  useEffect(() => {
    setHiddenOnMobile(false)
    lastScrollY.current = typeof window !== 'undefined' ? window.scrollY : 0
  }, [view])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastScrollY.current
      if (y <= 48) {
        setHiddenOnMobile(false)
      } else if (delta > 8 && y > 72) {
        setHiddenOnMobile(true)
      } else if (delta < -6) {
        setHiddenOnMobile(false)
      }
      lastScrollY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b border-[var(--pd-color-border)] bg-[var(--pd-color-bg)]/96 transition-transform duration-200 will-change-transform ${
        hiddenOnMobile ? 'max-sm:-translate-y-full max-sm:pointer-events-none' : 'translate-y-0'
      }`}
    >
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-2.5 px-5 py-2.5">
        <div className="flex items-center">
          {view === 'trip' ? (
            <GlassButton
              size="md"
              className="max-sm:h-11"
              iconPosition="start"
              icon={<HugeiconsIcon icon={ArrowLeft02Icon} aria-hidden="true" />}
              onClick={onBackHome}
            >
              全部行程
            </GlassButton>
          ) : (
            <span className="inline-flex h-10 items-center text-[15px] font-semibold tracking-tight text-[var(--pd-color-ink)]">
              Travel Trails
            </span>
          )}
        </div>

        {view === 'trip' && (
          <div className="order-3 flex w-full justify-center pt-1 sm:order-2 sm:w-auto sm:pt-0">
            <GlassTabs
              size="md"
              className="max-sm:[&_button]:h-11 max-sm:[&_button]:min-w-11"
              value={activeDay}
              onValueChange={onDayChange}
              options={DAY_TABS}
              aria-label="按天筛选行程"
            />
          </div>
        )}

        <div className="order-2 flex items-center gap-2 sm:order-3">
          <GlassButton
            size="md"
            className="h-11 w-11 !px-0 sm:h-10 sm:w-10"
            aria-label={theme === 'dark' ? '切换浅色外观' : '切换深色外观'}
            icon={
              <HugeiconsIcon
                icon={theme === 'dark' ? Sun03Icon : Moon02Icon}
                aria-hidden="true"
              />
            }
            onClick={onToggleTheme}
          />
        </div>
      </div>
    </header>
  )
}
