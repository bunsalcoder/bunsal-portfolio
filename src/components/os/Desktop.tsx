import {
  lazy,
  Suspense,
  useCallback,
  useMemo,
  useState,
  type MouseEvent,
} from 'react'
import { useOsKeyboardShortcuts } from '../../hooks/useOsKeyboardShortcuts'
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

function isDesktopContextTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  if (
    target.closest(
      '.os-window, .glass-dock, .glass-menubar, .os-layer-dock, .os-layer-menubar, .os-app-switcher-root, .os-context-menu, .widget-center, .widget-center-backdrop, button, a, input, textarea, select, [role="dialog"], [role="menu"], [data-dock-item], .os-desktop-shortcuts, .os-mobile-dock, .os-widget',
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
  } = useWindowManager()
  const {
    switcher,
    closeSwitcher,
    confirmSwitcher,
    selectSwitcherIndex,
  } = useOsKeyboardShortcuts()
  const [contextMenu, setContextMenu] = useState<DesktopContextMenuState>(null)
  const wallpaperBrightness = 0.55 + (controls.brightness / 100) * 0.7

  const closeContextMenu = useCallback(() => setContextMenu(null), [])

  // App Switcher opens via keyboard without a mousedown, so drop menu state
  // when that overlay is active (avoids a stuck menu above the switcher).
  if (switcher.open && contextMenu) {
    setContextMenu(null)
  }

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
        <SideNav />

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
            id="os-window-stage"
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

      <BottomDock />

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

      <DesktopContextMenu
        state={contextMenu}
        onClose={closeContextMenu}
        actions={contextActions}
      />
    </div>
  )
}
