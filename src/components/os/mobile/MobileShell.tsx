import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { useOsReducedMotion } from '../../../hooks/useOsReducedMotion'
import { useSpotlightSearch } from '../../../hooks/useSpotlightSearch'
import { useOsSettings } from '../../../os/OsSettingsContext'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import { LazyAppHost } from '../apps/LazyAppHost'
import Wallpaper from '../shell/Wallpaper'
import MobileAppSwitcher from './MobileAppSwitcher'
import MobileAppView from './MobileAppView'
import MobileControlCenter from './MobileControlCenter'
import MobileDock from './MobileDock'
import MobileHomeScreen from './MobileHomeScreen'
import MobileLibrary from './MobileLibrary'
import { MobileShellProvider } from './MobileShellContext'
import MobileStatusBar from './MobileStatusBar'
import MobileWidgetDashboard from './MobileWidgetDashboard'

const AboutApp = lazy(() => import('../apps/AboutApp'))
const AppearanceApp = lazy(() => import('../apps/AppearanceApp'))
const ContactApp = lazy(() => import('../apps/ContactApp'))
const ExperienceApp = lazy(() => import('../apps/ExperienceApp'))
const ProjectsApp = lazy(() => import('../apps/ProjectsApp'))
const ResumeApp = lazy(() => import('../apps/ResumeApp'))
const SkillsApp = lazy(() => import('../apps/SkillsApp'))
const SpotlightSearch = lazy(() => import('../shell/SpotlightSearch'))

export default function MobileShell() {
  const { controls } = useOsSettings()
  const {
    openApp,
    minimizeApp,
    frontmostAppId,
    windows,
    openAppIds,
  } = useWindowManager()
  const reducedMotion = useOsReducedMotion()
  const spotlight = useSpotlightSearch()
  const { openSpotlight, closeSpotlight, open: spotlightOpen } = spotlight

  const [controlCenterOpen, setControlCenterOpen] = useState(false)
  const [switcherOpen, setSwitcherOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [widgetsOpen, setWidgetsOpen] = useState(false)

  const wallpaperBrightness = 0.55 + (controls.brightness / 100) * 0.7

  const foregroundAppId =
    frontmostAppId &&
    windows[frontmostAppId].open &&
    !windows[frontmostAppId].minimized
      ? frontmostAppId
      : null

  const switcherVisible = switcherOpen && !spotlightOpen
  const controlCenterVisible = controlCenterOpen && !spotlightOpen
  const libraryVisible = libraryOpen && !spotlightOpen
  const widgetsVisible = widgetsOpen && !spotlightOpen
  const homeVisible =
    foregroundAppId == null && !switcherVisible && !widgetsVisible

  const closeOverlays = useCallback(() => {
    setControlCenterOpen(false)
    setSwitcherOpen(false)
    setLibraryOpen(false)
    setWidgetsOpen(false)
    closeSpotlight()
  }, [closeSpotlight])

  const goHome = useCallback(() => {
    closeOverlays()
    for (const id of openAppIds) {
      if (!windows[id].minimized) {
        minimizeApp(id)
      }
    }
  }, [closeOverlays, minimizeApp, openAppIds, windows])

  const openSwitcher = useCallback(() => {
    setControlCenterOpen(false)
    setLibraryOpen(false)
    setWidgetsOpen(false)
    closeSpotlight()
    setSwitcherOpen(true)
  }, [closeSpotlight])

  const openControlCenter = useCallback(() => {
    setSwitcherOpen(false)
    setLibraryOpen(false)
    setWidgetsOpen(false)
    closeSpotlight()
    setControlCenterOpen(true)
  }, [closeSpotlight])

  const openWidgets = useCallback(() => {
    setControlCenterOpen(false)
    setSwitcherOpen(false)
    setLibraryOpen(false)
    closeSpotlight()
    setWidgetsOpen(true)
  }, [closeSpotlight])

  const openSearch = useCallback(() => {
    setControlCenterOpen(false)
    setSwitcherOpen(false)
    setLibraryOpen(false)
    setWidgetsOpen(false)
    openSpotlight()
  }, [openSpotlight])

  const handleOpenApp = useCallback(
    (id: AppId) => {
      closeOverlays()
      openApp(id)
    },
    [closeOverlays, openApp],
  )

  const handleBack = useCallback(() => {
    if (foregroundAppId) {
      minimizeApp(foregroundAppId)
    }
  }, [foregroundAppId, minimizeApp])

  const handleSelectFromSwitcher = useCallback(
    (id: AppId) => {
      setSwitcherOpen(false)
      openApp(id)
    },
    [openApp],
  )

  const shellApi = useMemo(
    () => ({
      goHome,
      openSwitcher,
      openControlCenter,
      openWidgets,
    }),
    [goHome, openControlCenter, openSwitcher, openWidgets],
  )

  // Optional: swipe-down from top edge to open Control Center (non-essential).
  useEffect(() => {
    if (reducedMotion) return
    let startY = 0
    let tracking = false

    const onStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      const y = event.touches[0].clientY
      if (y > 28) return
      if (foregroundAppId || widgetsOpen) return
      startY = y
      tracking = true
    }
    const onMove = (event: TouchEvent) => {
      if (!tracking || event.touches.length !== 1) return
      const dy = event.touches[0].clientY - startY
      if (dy > 56) {
        tracking = false
        openControlCenter()
      }
    }
    const onEnd = () => {
      tracking = false
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('touchend', onEnd)
    return () => {
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
    }
  }, [foregroundAppId, openControlCenter, reducedMotion, widgetsOpen])

  return (
    <MobileShellProvider value={shellApi}>
      <div className="os-mobile-shell relative flex h-[100dvh] flex-col overflow-hidden text-text">
        <div
          className="os-layer-wallpaper pointer-events-none absolute inset-0"
          style={{ filter: `brightness(${wallpaperBrightness})` }}
          aria-hidden
        >
          <Wallpaper />
        </div>

        <MobileStatusBar
          onOpenControlCenter={openControlCenter}
          elevated={foregroundAppId != null}
        />

        <div className="os-mobile-shell-main relative z-[var(--z-desktop-chrome)] flex min-h-0 flex-1 flex-col">
          <MobileHomeScreen
            visible={homeVisible}
            onOpenApp={handleOpenApp}
            onOpenWidgets={openWidgets}
          />

          <div
            id="os-window-stage"
            data-os-presentation="mobile"
            className={`os-mobile-app-stage${
              foregroundAppId ? ' os-mobile-app-stage--active' : ''
            }`}
            aria-hidden={foregroundAppId == null}
          >
            {foregroundAppId ? (
              <MobileAppView
                appId={foregroundAppId}
                onBack={handleBack}
                onHome={goHome}
                onOpenSwitcher={openSwitcher}
                hideChrome={foregroundAppId === 'appearance'}
              />
            ) : null}
            <div className="os-mobile-app-hosts">
              <LazyAppHost id="projects">
                <ProjectsApp />
              </LazyAppHost>
              <LazyAppHost id="about">
                <AboutApp />
              </LazyAppHost>
              <LazyAppHost id="experience">
                <ExperienceApp />
              </LazyAppHost>
              <LazyAppHost id="skills">
                <SkillsApp />
              </LazyAppHost>
              <LazyAppHost id="resume">
                <ResumeApp />
              </LazyAppHost>
              <LazyAppHost id="contact">
                <ContactApp />
              </LazyAppHost>
              <LazyAppHost id="appearance">
                <AppearanceApp />
              </LazyAppHost>
            </div>
          </div>

          <MobileWidgetDashboard
            open={widgetsVisible}
            onClose={() => setWidgetsOpen(false)}
          />
        </div>

        {/* Dock reserves layout space so home icons never sit underneath it. */}
        {homeVisible ? (
          <MobileDock
            onOpenLibrary={() => {
              if (libraryOpen) {
                setLibraryOpen(false)
                return
              }
              closeSpotlight()
              setControlCenterOpen(false)
              setSwitcherOpen(false)
              setWidgetsOpen(false)
              setLibraryOpen(true)
            }}
            onOpenSearch={openSearch}
            onOpenApp={handleOpenApp}
            libraryOpen={libraryVisible}
          />
        ) : null}

        <MobileControlCenter
          open={controlCenterVisible}
          onClose={() => setControlCenterOpen(false)}
          onOpenApp={() => undefined}
        />

        <MobileAppSwitcher
          open={switcherVisible}
          onClose={() => setSwitcherOpen(false)}
          onHome={goHome}
          onSelect={handleSelectFromSwitcher}
        />

        <MobileLibrary
          open={libraryVisible}
          onClose={() => setLibraryOpen(false)}
          onOpenApp={handleOpenApp}
        />

        {spotlightOpen ? (
          <Suspense fallback={null}>
            <SpotlightSearch controller={spotlight} />
          </Suspense>
        ) : null}
      </div>
    </MobileShellProvider>
  )
}
