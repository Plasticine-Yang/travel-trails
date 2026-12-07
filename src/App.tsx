import { useCallback, useEffect, useRef, useState } from 'react'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'
import { sweepPage } from '@/components/liquid-glass/glass-sweep'
import { TopDock } from '@/components/TopDock'
import { PortalView } from '@/components/PortalView'
import { TripView } from '@/components/TripView'
import { LightboxDialog } from '@/components/LightboxDialog'
import { TRIPS, type TripRecord } from '@/data/trips'

function readInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark'
  const attr = document.documentElement.getAttribute('data-theme')
  if (attr === 'light' || attr === 'dark') return attr
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readInitialSlug(): string | null {
  if (typeof window === 'undefined') return null
  const hash = window.location.hash.replace(/^#\/?/, '')
  if (hash.startsWith('trip/')) {
    const slug = hash.slice(5).split('/')[0]
    if (TRIPS.some((t) => t.slug === slug)) return slug
  }
  const path = window.location.pathname
  const match = path.match(/trips\/([^/]+)/)
  if (match && TRIPS.some((t) => t.slug === match[1])) {
    return match[1]
  }
  return null
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(readInitialTheme)
  const [activeSlug, setActiveSlug] = useState<string | null>(readInitialSlug)
  const [activeDay, setActiveDay] = useState<string>('all')
  const [portalFilter, setPortalFilter] = useState<string>('all')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const videoSectionRef = useRef<HTMLElement | null>(null)

  const currentTrip: TripRecord =
    TRIPS.find((t) => t.slug === activeSlug) ?? TRIPS[0]

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    try {
      localStorage.setItem('travel-trails-theme', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '')
      if (hash.startsWith('trip/')) {
        const slug = hash.slice(5).split('/')[0]
        if (TRIPS.some((t) => t.slug === slug)) {
          setActiveSlug(slug)
          return
        }
      }
      setActiveSlug(null)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigateWithSweep = useCallback((nextSlug: string | null) => {
    const apply = () => {
      setActiveSlug(nextSlug)
      setActiveDay('all')
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      const nextHash = nextSlug ? `#/trip/${nextSlug}` : '#/'
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash)
      }
    }

    const swept = sweepPage({
      from: nextSlug ? 'bottom' : 'top',
      at: { x: window.innerWidth / 2, y: nextSlug ? window.innerHeight * 0.65 : 32 },
      work: new Promise<void>((resolve) => setTimeout(resolve, 60)),
      change: apply,
    })
    if (!swept) apply()
  }, [])

  const handleOpenTrip = useCallback(
    (trip: TripRecord) => {
      navigateWithSweep(trip.slug)
    },
    [navigateWithSweep]
  )

  const handleBackHome = useCallback(() => {
    navigateWithSweep(null)
  }, [navigateWithSweep])

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const handleCopyText = useCallback((label: string, text: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).then(() => {
        toast({ title: `已复制${label}`, description: '可直接粘贴到微信或备忘录分享' })
      })
    } else {
      toast({ title: `已准备好${label}`, description: text.slice(0, 48) })
    }
  }, [])

  const handleOpenImageBySrc = useCallback(
    (src: string) => {
      const idx = currentTrip.gallery.findIndex((g) => g.src === src)
      setLightboxIndex(idx >= 0 ? idx : 0)
    },
    [currentTrip]
  )

  return (
    <div className="spatial-canvas min-h-dvh text-[var(--ink)] transition-colors duration-300">
      <TopDock
        view={activeSlug ? 'trip' : 'portal'}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onBackHome={handleBackHome}
        activeDay={activeDay}
        onDayChange={setActiveDay}
        portalFilter={portalFilter}
        onPortalFilterChange={setPortalFilter}
        onOpenGallery={() => setLightboxIndex(0)}
        onScrollVideo={() =>
          videoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
        onCopySummary={() =>
          handleCopyText(
            '行程速览',
            `${currentTrip.title}\n${currentTrip.dates}\n${currentTrip.route}\n${currentTrip.flights.outbound}\n${currentTrip.flights.inbound}`
          )
        }
      />

      {activeSlug ? (
        <TripView
          trip={currentTrip}
          activeDay={activeDay}
          onDayChange={setActiveDay}
          onOpenLightbox={setLightboxIndex}
          onOpenImageBySrc={handleOpenImageBySrc}
          videoSectionRef={videoSectionRef}
        />
      ) : (
        <PortalView
          trips={TRIPS}
          filter={portalFilter}
          onOpenTrip={handleOpenTrip}
          onOpenLightbox={setLightboxIndex}
          onCopyText={handleCopyText}
        />
      )}

      <footer className="mx-auto max-w-[1360px] border-t border-[var(--hairline)] px-4 py-8 text-center text-xs text-[var(--ink-muted)] sm:px-6">
        Travel Trails · Powered by Liquid Glass WebGL2 Design System · 小红书非广告帖实测复核
      </footer>

      <LightboxDialog
        images={currentTrip.gallery}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />

      <GlassToaster side="top" align="end" />
    </div>
  )
}

export default App
