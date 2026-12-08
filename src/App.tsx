import { useCallback, useEffect, useState } from 'react'
import { GlassToaster, toast } from '@/components/liquid-glass/glass-toast'
import { TopDock } from '@/components/TopDock'
import { PortalView } from '@/components/PortalView'
import { TripView } from '@/components/TripView'
import { LightboxDialog } from '@/components/LightboxDialog'
import { TRIPS, type TripRecord } from '@/data/trips'

function readInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light'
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
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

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

  const navigate = useCallback((nextSlug: string | null) => {
    setActiveSlug(nextSlug)
    setActiveDay('all')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    const nextHash = nextSlug ? `#/trip/${nextSlug}` : '#/'
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash)
    }
  }, [])

  const handleOpenTrip = useCallback(
    (trip: TripRecord) => {
      navigate(trip.slug)
    },
    [navigate]
  )

  const handleBackHome = useCallback(() => {
    navigate(null)
  }, [navigate])

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const handleCopyText = useCallback((label: string, text: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).then(() => {
        toast({ title: `已复制${label}`, description: '可直接粘贴分享' })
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
    <div className="ice-canvas min-h-dvh w-full text-[var(--pd-color-ink)] transition-colors duration-200">
      <TopDock
        view={activeSlug ? 'trip' : 'portal'}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onBackHome={handleBackHome}
        activeDay={activeDay}
        onDayChange={setActiveDay}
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
        />
      ) : (
        <PortalView
          trips={TRIPS}
          onOpenTrip={handleOpenTrip}
          onOpenLightbox={setLightboxIndex}
          onCopyText={handleCopyText}
        />
      )}

      <footer className="mx-auto max-w-[920px] border-t border-[var(--pd-color-border)] px-5 py-8 text-xs text-[var(--pd-color-ink-muted)]">
        Travel Trails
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
