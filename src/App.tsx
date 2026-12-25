import { useCallback, useEffect, useState } from 'react'
import { CommandPalette, Toaster, type CommandAction } from '@/components/ui'
import { AppSidebar } from '@/components/AppSidebar'
import { TopBar } from '@/components/TopBar'
import { PortalView } from '@/components/PortalView'
import { TripView } from '@/components/TripView'
import { LightboxDialog } from '@/components/LightboxDialog'
import { TRIPS, type TripRecord } from '@/data/trips'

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

export interface PendingJump {
  nonce: number
  type: 'section' | 'stop' | 'luggage' | 'ticket'
  targetId: string
}

export function App() {
  const [activeSlug, setActiveSlug] = useState<string | null>(readInitialSlug)
  const [activeDay, setActiveDay] = useState<string>('all')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [pendingJump, setPendingJump] = useState<PendingJump | null>(null)

  const currentTrip: TripRecord =
    TRIPS.find((t) => t.slug === activeSlug) ?? TRIPS[0]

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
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
    [navigate],
  )

  const handleJumpSection = useCallback(
    (sectionId: string) => {
      if (!activeSlug) {
        navigate(currentTrip.slug)
      }
      setPendingJump({ nonce: Date.now(), type: 'section', targetId: sectionId })
    },
    [activeSlug, currentTrip.slug, navigate],
  )

  const handleOpenLuggageFromSidebar = useCallback(() => {
    if (!activeSlug) {
      navigate(currentTrip.slug)
    }
    setPendingJump({ nonce: Date.now(), type: 'luggage', targetId: '' })
  }, [activeSlug, currentTrip.slug, navigate])

  const handleCommandExecute = useCallback(
    (action: CommandAction) => {
      if (action.type === 'nav-portal') {
        navigate(null)
        return
      }
      if (action.type === 'nav-trip') {
        navigate(action.slug)
        return
      }
      if (!activeSlug) {
        navigate(currentTrip.slug)
      }
      if (action.type === 'section') {
        setPendingJump({ nonce: Date.now(), type: 'section', targetId: action.sectionId })
      } else if (action.type === 'stop') {
        setPendingJump({ nonce: Date.now(), type: 'stop', targetId: action.stopId })
      } else if (action.type === 'luggage') {
        setPendingJump({ nonce: Date.now(), type: 'luggage', targetId: action.luggageId })
      } else if (action.type === 'ticket') {
        setPendingJump({ nonce: Date.now(), type: 'ticket', targetId: action.ticketId })
      }
    },
    [activeSlug, currentTrip.slug, navigate],
  )

  const handleOpenImageBySrc = useCallback(
    (src: string) => {
      const idx = currentTrip.gallery.findIndex((g) => g.src === src)
      setLightboxIndex(idx >= 0 ? idx : 0)
    },
    [currentTrip],
  )

  return (
    <div className="flex min-h-dvh w-full bg-[var(--pd-color-bg)] text-[var(--pd-color-ink)]">
      <AppSidebar
        view={activeSlug ? 'trip' : 'portal'}
        trips={TRIPS}
        currentTrip={currentTrip}
        activeDay={activeDay}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenPortal={() => navigate(null)}
        onOpenTrip={(slug) => navigate(slug)}
        onDayChange={setActiveDay}
        onJumpSection={handleJumpSection}
        onOpenLuggage={handleOpenLuggageFromSidebar}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          view={activeSlug ? 'trip' : 'portal'}
          tripShortTitle={currentTrip.shortTitle}
          activeDay={activeDay}
          onDayChange={setActiveDay}
          onBackHome={() => navigate(null)}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <div className="flex-1">
          {activeSlug ? (
            <TripView
              trip={currentTrip}
              activeDay={activeDay}
              lightboxOpen={lightboxIndex !== null}
              pendingJump={pendingJump}
              onConsumeJump={() => setPendingJump(null)}
              onOpenImageBySrc={handleOpenImageBySrc}
            />
          ) : (
            <PortalView
              trips={TRIPS}
              onOpenTrip={handleOpenTrip}
              onOpenLightbox={setLightboxIndex}
            />
          )}
        </div>

        <footer className="mt-8 border-t border-[var(--pd-color-border)] bg-[var(--pd-color-surface)]">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-[var(--pd-color-ink-muted)] sm:px-6">
            <span>Travel Trails · 行程路线与票务蓝图</span>
            <span className="font-mono tabular-nums">{currentTrip.dates}</span>
          </div>
        </footer>
      </div>

      <LightboxDialog
        images={currentTrip.gallery}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />

      <CommandPalette
        open={searchOpen}
        onOpenChange={setSearchOpen}
        trip={currentTrip}
        onExecute={handleCommandExecute}
      />

      <Toaster />
    </div>
  )
}

export default App
