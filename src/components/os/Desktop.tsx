import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react'
import { useOsReducedMotion } from '../../hooks/useOsReducedMotion'
import { useLaunchpad } from '../../hooks/useLaunchpad'
import { useMissionControl } from '../../hooks/useMissionControl'
import { useOsKeyboardShortcuts } from '../../hooks/useOsKeyboardShortcuts'
import { useSpotlightSearch } from '../../hooks/useSpotlightSearch'
import { useOsSettings } from '../../os/OsSettingsContext'
import { useWindowManager } from '../../os/WindowManagerContext'
import { LazyAppHost } from './apps/LazyAppHost'
import BottomDock from './shell/BottomDock'
import DesktopContextMenu, {
  DESKTOP_CONTEXT_ICONS,
  type DesktopContextMenuAction,
  type DesktopContextMenuState,
} from './shell/DesktopContextMenu'
import DesktopGreeting from './shell/DesktopGreeting'
import MenuBar from './shell/MenuBar'
import SideNav from './shell/SideNav'
import Wallpaper from './shell/Wallpaper'
import ControlCenterWidget from './widgets/ControlCenterWidget'
import ProfileWidget from './widgets/ProfileWidget'
import QuickActionsWidget from './widgets/QuickActionsWidget'

const AboutApp = lazy(() => import('./apps/AboutApp'))
const AppearanceApp = lazy(() => import('./apps/AppearanceApp'))
const ContactApp = lazy(() => import('./apps/ContactApp'))
const ExperienceApp = lazy(() => import('./apps/ExperienceApp'))
const ProjectsApp = lazy(() => import('./apps/ProjectsApp'))
const ResumeApp = lazy(() => import('./apps/ResumeApp'))
const SkillsApp = lazy(() => import('./apps/SkillsApp'))
const AppSwitcher = lazy(() => import('./shell/AppSwitcher'))
const Launchpad = lazy(() => import('./shell/Launchpad'))
const MissionControl = lazy(() => import('./shell/MissionControl'))
const SpotlightSearch = lazy(() => import('./shell/SpotlightSearch'))

function isDesktopContextTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  if (
    target.closest(
      '.os-window, .glass-dock, .glass-menubar, .os-layer-dock, .os-layer-menubar, .os-app-switcher-root, .os-spotlight-root, .os-launchpad-root, .os-mission-control-root, .os-context-menu, .widget-center, .widget-center-backdrop, button, a, input, textarea, select, [role="dialog"], [role="menu"], [data-dock-item], .os-desktop-shortcuts, .os-mobile-dock, .os-widget',
    )
  ) {
    return false
  }
  return true
}

export default function Desktop() {
  const { controls, desktop, setDesktop, setSettingsSection } = useOsSettings()
  const {
    openApp,
    toggleShowDesktop,
    isShowDesktopActive,
    switchNonce,
    switchDirection,
    activeDesktopId,
  } = useWindowManager()
  const reducedMotion = useOsReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const {
    switcher,
    closeSwitcher,
    confirmSwitcher,
    selectSwitcherIndex,
  } = useOsKeyboardShortcuts()
  const spotlight = useSpotlightSearch()
  const launchpad = useLaunchpad()
  const { openSpotlight, closeSpotlight } = spotlight
  const {
    open: launchpadOpen,
    openLaunchpad,
    closeLaunchpad,
  } = launchpad
  const dismissPeerOverlaysForMissionControl = useCallback(() => {
    closeSpotlight()
    closeSwitcher()
    closeLaunchpad()
  }, [closeLaunchpad, closeSpotlight, closeSwitcher])
  const missionControl = useMissionControl({
    onBeforeOpen: dismissPeerOverlaysForMissionControl,
  })
  const {
    open: missionControlOpen,
    openMissionControl,
    closeMissionControl,
  } = missionControl
  const [contextMenu, setContextMenu] = useState<DesktopContextMenuState>(null)
  const wallpaperBrightness = 0.55 + (controls.brightness / 100) * 0.7

  const closeContextMenu = useCallback(() => setContextMenu(null), [])

  // App Switcher / Spotlight / Launchpad / Mission Control open via keyboard
  // without a mousedown, so drop menu state when those overlays are active.
  if (switcher.open && contextMenu) {
    setContextMenu(null)
  }
  if (spotlight.open && contextMenu) {
    setContextMenu(null)
  }
  if (launchpadOpen && contextMenu) {
    setContextMenu(null)
  }
  if (missionControlOpen && contextMenu) {
    setContextMenu(null)
  }

  useEffect(() => {
    if (spotlight.open && switcher.open) {
      closeSwitcher()
    }
  }, [closeSwitcher, spotlight.open, switcher.open])

  // Mutual exclusion among full-screen shell overlays.
  useEffect(() => {
    if (spotlight.open || switcher.open || missionControlOpen) {
      closeLaunchpad()
    }
  }, [closeLaunchpad, missionControlOpen, spotlight.open, switcher.open])

  useEffect(() => {
    if (spotlight.open || switcher.open || launchpadOpen) {
      closeMissionControl()
    }
  }, [closeMissionControl, launchpadOpen, spotlight.open, switcher.open])

  // Subtle Spaces-like horizontal slide when changing virtual desktops.
  useEffect(() => {
    if (switchNonce === 0 || !switchDirection || reducedMotion) return
    const stage = stageRef.current
    if (!stage) return
    const className =
      switchDirection === 'left'
        ? 'os-spaces-slide-left'
        : 'os-spaces-slide-right'
    stage.classList.remove('os-spaces-slide-left', 'os-spaces-slide-right')
    // Force reflow so repeated switches replay the animation.
    void stage.offsetWidth
    stage.classList.add(className)
    const onEnd = () => {
      stage.classList.remove(className)
    }
    stage.addEventListener('animationend', onEnd)
    return () => {
      stage.removeEventListener('animationend', onEnd)
      stage.classList.remove(className)
    }
  }, [reducedMotion, switchDirection, switchNonce])

  const openLaunchpadExclusive = useCallback(() => {
    closeSpotlight()
    closeSwitcher()
    closeMissionControl()
    openLaunchpad()
  }, [closeMissionControl, closeSpotlight, closeSwitcher, openLaunchpad])

  const openMissionControlExclusive = useCallback(() => {
    openMissionControl()
  }, [openMissionControl])

  const toggleLaunchpadExclusive = useCallback(() => {
    if (launchpadOpen) {
      closeLaunchpad()
      return
    }
    openLaunchpadExclusive()
  }, [closeLaunchpad, launchpadOpen, openLaunchpadExclusive])

  const onDesktopContextMenu = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (!isDesktopContextTarget(event.target)) return
      event.preventDefault()
      setContextMenu({ x: event.clientX, y: event.clientY })
    },
    [],
  )

  const contextActions = useMemo<DesktopContextMenuAction[]>(
    () => [
      {
        id: 'settings',
        label: 'System Settings',
        icon: DESKTOP_CONTEXT_ICONS.settings,
        onSelect: () => {
          setSettingsSection('appearance')
          openApp('appearance')
        },
      },
      {
        id: 'wallpaper',
        label: 'Change Wallpaper…',
        icon: DESKTOP_CONTEXT_ICONS.wallpaper,
        onSelect: () => {
          setSettingsSection('wallpaper')
          openApp('appearance')
        },
      },
      {
        id: 'icons',
        label: desktop.showDesktopShortcuts
          ? 'Hide Desktop Icons'
          : 'Show Desktop Icons',
        icon: desktop.showDesktopShortcuts
          ? DESKTOP_CONTEXT_ICONS.iconsOff
          : DESKTOP_CONTEXT_ICONS.iconsOn,
        onSelect: () =>
          setDesktop('showDesktopShortcuts', !desktop.showDesktopShortcuts),
      },
      {
        id: 'widgets',
        label: desktop.showWidgets ? 'Hide Desktop Widgets' : 'Show Desktop Widgets',
        icon: DESKTOP_CONTEXT_ICONS.widgets,
        onSelect: () => setDesktop('showWidgets', !desktop.showWidgets),
      },
      {
        id: 'mission-control',
        label: 'Mission Control',
        icon: DESKTOP_CONTEXT_ICONS.missionControl,
        onSelect: () => openMissionControlExclusive(),
      },
      {
        id: 'show-desktop',
        label: isShowDesktopActive ? 'Restore Windows' : 'Show Desktop',
        icon: isShowDesktopActive
          ? DESKTOP_CONTEXT_ICONS.restore
          : DESKTOP_CONTEXT_ICONS.showDesktop,
        onSelect: () => toggleShowDesktop(),
      },
    ],
    [
      desktop.showDesktopShortcuts,
      desktop.showWidgets,
      isShowDesktopActive,
      openApp,
      openMissionControlExclusive,
      setDesktop,
      setSettingsSection,
      toggleShowDesktop,
    ],
  )

  return (
    <div
      className="os-desktop relative flex h-[100dvh] flex-col overflow-hidden text-text max-lg:h-auto max-lg:min-h-[100dvh] max-lg:overflow-x-hidden max-lg:overflow-y-visible"
      onContextMenu={onDesktopContextMenu}
    >
      <div
        className="os-layer-wallpaper pointer-events-none absolute inset-0"
        style={{ filter: `brightness(${wallpaperBrightness})` }}
        aria-hidden
      >
        <Wallpaper />
      </div>

      <MenuBar />

      <div id="main-os" className="relative z-[var(--z-desktop-chrome)] flex min-h-0 min-w-0 flex-1">
        <SideNav
          onOpenSpotlight={openSpotlight}
          onToggleLaunchpad={toggleLaunchpadExclusive}
          launchpadOpen={launchpadOpen}
        />

        <div className="relative min-h-0 min-w-0 w-full max-w-full flex-1 max-lg:flex max-lg:flex-col max-lg:gap-3 max-lg:px-3 max-lg:pt-3 max-lg:pb-24">
          {desktop.showGreeting ? <DesktopGreeting /> : null}

          {desktop.showWidgets ? (
            <aside
              className="os-desktop-widgets os-layer-desktop-icons"
              aria-label="Desktop profile"
            >
              <div className="os-desktop-widgets-stack">
                {desktop.showProfileWidget ? <ProfileWidget /> : null}
                <div className="os-desktop-widgets-mobile-only">
                  <QuickActionsWidget />
                </div>
                <div className="os-desktop-widgets-mobile-only">
                  <ControlCenterWidget />
                </div>
              </div>
            </aside>
          ) : null}

          <div
            ref={stageRef}
            id="os-window-stage"
            data-active-desktop={activeDesktopId}
            className="os-layer-windows absolute inset-0 max-lg:static max-lg:flex max-lg:w-full max-lg:max-w-full max-lg:min-w-0 max-lg:flex-col max-lg:gap-3"
          >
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
      </div>

      <BottomDock
        onOpenSpotlight={openSpotlight}
        onToggleLaunchpad={toggleLaunchpadExclusive}
        launchpadOpen={launchpadOpen}
      />

      {switcher.open ? (
        <Suspense fallback={null}>
          <AppSwitcher
            open={switcher.open}
            appIds={switcher.appIds}
            selectedIndex={switcher.selectedIndex}
            session={switcher.session}
            onSelectIndex={selectSwitcherIndex}
            onConfirm={confirmSwitcher}
            onCancel={closeSwitcher}
          />
        </Suspense>
      ) : null}

      {launchpadOpen ? (
        <Suspense fallback={null}>
          <Launchpad controller={launchpad} />
        </Suspense>
      ) : null}

      {missionControlOpen ? (
        <Suspense fallback={null}>
          <MissionControl
            controller={missionControl}
            onOpenLaunchpad={openLaunchpadExclusive}
          />
        </Suspense>
      ) : null}

      {spotlight.open ? (
        <Suspense fallback={null}>
          <SpotlightSearch controller={spotlight} />
        </Suspense>
      ) : null}

      <DesktopContextMenu
        state={contextMenu}
        onClose={closeContextMenu}
        actions={contextActions}
      />
    </div>
  )
}
