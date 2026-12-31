import { faBluetooth } from '@fortawesome/free-brands-svg-icons'
import {
  faBell,
  faLayerGroup,
  faPlus,
  faSliders,
  faTableCells,
  faWifi,
} from '@fortawesome/free-solid-svg-icons'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { APP_BY_ID } from '../../../os/apps'
import { useNotifications } from '../../../os/NotificationContext'
import { useOsSettings } from '../../../os/OsSettingsContext'
import {
  useShellPanels,
  type ShellPanelId,
} from '../../../os/ShellPanelsContext'
import { useWindowManager } from '../../../os/WindowManagerContext'
import ThemeToggleIcon from '../icons/ThemeToggleIcon'
import UiIcon from '../icons/UiIcon'
import ControlCenter from './ControlCenter'
import NotificationCenter from './NotificationCenter'
import WidgetCenter from './WidgetCenter'

function formatClock(date: Date) {
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function MenubarPanel({
  id,
  labelledBy,
  align = 'right',
  children,
}: {
  id: string
  labelledBy: string
  align?: 'left' | 'right'
  children: ReactNode
}) {
  return (
    <div
      id={id}
      role="dialog"
      aria-labelledby={labelledBy}
      data-os-overlay="true"
      className={`surface-popover absolute top-[calc(100%+0.4rem)] z-[300] min-w-[15rem] rounded-xl p-3 ${
        align === 'left' ? 'left-0' : 'right-0'
      }`}
    >
      {children}
    </div>
  )
}

export default function MenuBar() {
  const {
    themePreference,
    setThemePreference,
    resolvedTheme,
    setSettingsSection,
  } = useOsSettings()
  const {
    openApp,
    frontmostAppId,
    desktops,
    activeDesktopId,
    activeDesktop,
    switchDesktop,
    closeApp,
    minimizeApp,
    createDesktop,
    canCreateDesktop,
  } = useWindowManager()
  const { unreadCount } = useNotifications()
  const {
    openPanel,
    setOpenPanel,
    togglePanel: toggleShellPanel,
  } = useShellPanels()
  const frontmost = frontmostAppId
  const [appMenu, setAppMenu] = useState<string | null>(null)
  const [now, setNow] = useState(() => new Date())
  const barRef = useRef<HTMLElement>(null)
  const reactId = useId()
  const activeDesktopIndex = Math.max(
    0,
    desktops.findIndex((desk) => desk.id === activeDesktopId),
  )
  const spacesLabel = activeDesktop?.name ?? 'Desktop'

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!openPanel && !appMenu) return
    const onPointer = (e: MouseEvent) => {
      const target = e.target
      if (!(target instanceof Node)) return
      if (barRef.current?.contains(target)) return
      // Widget Center portals to document.body (menubar backdrop-filter
      // would otherwise trap position:fixed descendants).
      if (
        target instanceof Element &&
        target.closest('.widget-center, .widget-center-backdrop')
      ) {
        return
      }
      setOpenPanel(null)
      setAppMenu(null)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      setOpenPanel(null)
    }
    window.addEventListener('mousedown', onPointer)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('mousedown', onPointer)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [openPanel, appMenu, setOpenPanel])

  const togglePanel = useCallback(
    (panel: Exclude<ShellPanelId, null>) => {
      toggleShellPanel(panel)
    },
    [toggleShellPanel],
  )

  const themeLabel = resolvedTheme === 'dark' ? 'Light Mode' : 'Dark Mode'
  const appMenus: {
    label: string
    items: { label: string; hint?: string; disabled?: boolean; run: () => void }[]
  }[] = [
    {
      label: 'File',
      items: [
        {
          label: 'Close Window',
          hint: '⌘W',
          disabled: !frontmost,
          run: () => frontmost && closeApp(frontmost),
        },
      ],
    },
    {
      label: 'View',
      items: [
        {
          label: themeLabel,
          run: () =>
            setThemePreference(resolvedTheme === 'dark' ? 'light' : 'dark'),
        },
        { label: 'Appearance Settings…', run: () => openApp('appearance') },
      ],
    },
    {
      label: 'Window',
      items: [
        {
          label: 'Minimize',
          hint: '⌘M',
          disabled: !frontmost,
          run: () => frontmost && minimizeApp(frontmost),
        },
      ],
    },
    {
      label: 'Help',
      items: [
        { label: 'Contact Bunsal', run: () => openApp('contact') },
        { label: 'About Me', run: () => openApp('about') },
      ],
    },
  ]
  const activeName = frontmost ? APP_BY_ID[frontmost].title : 'Desktop'

  return (
    <header
      ref={barRef}
      className="os-layer-menubar glass-menubar relative flex h-[var(--menubar-h)] shrink-0 items-center justify-between gap-2.5 px-3.5 text-text select-none"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex shrink-0 items-center gap-2">
          <span
            aria-hidden
            className="inline-flex h-[17px] w-[17px] items-center justify-center rounded-[4px] bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-hover)] text-[8.5px] font-bold leading-none text-[var(--accent-fg)]"
          >
            B
          </span>
          <span className="type-menubar hidden font-semibold tracking-tight sm:inline">
            BUNSAL OS
          </span>
        </span>

        <span
          className="type-menubar hidden max-w-[11rem] truncate font-semibold text-text md:inline"
          title={activeName}
        >
          {activeName}
        </span>

        <nav
          aria-label="Application menu"
          className="type-menubar hidden items-center gap-0.5 lg:flex"
        >
          {appMenus.map((menu) => (
            <div key={menu.label} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={appMenu === menu.label}
                onClick={() =>
                  setAppMenu(appMenu === menu.label ? null : menu.label)
                }
                onMouseEnter={() => appMenu && setAppMenu(menu.label)}
                className={`rounded-md px-2 py-1 text-text transition-colors hover:bg-[color-mix(in_srgb,var(--text)_8%,transparent)] ${
                  appMenu === menu.label
                    ? 'bg-[color-mix(in_srgb,var(--text)_12%,transparent)]'
                    : ''
                }`}
              >
                {menu.label}
              </button>
              {appMenu === menu.label ? (
                <div
                  role="menu"
                  data-os-overlay="true"
                  className="surface-popover absolute left-0 top-[calc(100%+0.4rem)] z-[300] min-w-[13rem] rounded-xl p-1.5"
                >
                  {menu.items.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      role="menuitem"
                      disabled={item.disabled}
                      onClick={() => {
                        setAppMenu(null)
                        item.run()
                      }}
                      className="type-description flex w-full items-center justify-between gap-6 rounded-md px-2.5 py-1 text-left text-text transition-colors hover:bg-[var(--accent-primary)] hover:text-[var(--accent-fg)] disabled:pointer-events-none disabled:opacity-40"
                    >
                      <span>{item.label}</span>
                      {item.hint ? (
                        <span className="opacity-60">{item.hint}</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </nav>

        <div className="relative">
          <button
            type="button"
            id={`${reactId}-spaces`}
            aria-label={`Virtual desktop: ${spacesLabel}`}
            aria-expanded={openPanel === 'spaces'}
            aria-controls={`${reactId}-spaces-panel`}
            title={`${spacesLabel} (${activeDesktopIndex + 1}/${Math.max(desktops.length, 1)})`}
            onClick={() => togglePanel('spaces')}
            className={`type-menubar flex max-w-[9.5rem] items-center gap-1.5 rounded-md px-1.5 py-1 text-text-muted transition-colors duration-[var(--duration-fast)] hover:bg-[color-mix(in_srgb,var(--text)_8%,transparent)] hover:text-text sm:max-w-[11rem] ${
              openPanel === 'spaces'
                ? 'bg-[color-mix(in_srgb,var(--text)_10%,transparent)] text-text'
                : ''
            }`}
          >
            <UiIcon icon={faLayerGroup} size="xs" />
            <span className="truncate font-medium">{spacesLabel}</span>
            <span
              className="hidden tabular-nums text-text-soft sm:inline"
              aria-hidden
            >
              {activeDesktopIndex + 1}/{Math.max(desktops.length, 1)}
            </span>
          </button>
          {openPanel === 'spaces' ? (
            <MenubarPanel
              id={`${reactId}-spaces-panel`}
              labelledBy={`${reactId}-spaces`}
              align="left"
            >
              <p className="type-label mb-2 text-text-soft">Desktops</p>
              <div
                className="flex flex-col gap-1"
                role="listbox"
                aria-label="Virtual desktops"
              >
                {desktops.map((desk, index) => {
                  const selected = desk.id === activeDesktopId
                  return (
                    <button
                      key={desk.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      data-desktop-id={desk.id}
                      onClick={() => {
                        switchDesktop(desk.id)
                        setOpenPanel(null)
                      }}
                      className={`type-label flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left transition-colors duration-[var(--duration-fast)] ${
                        selected
                          ? 'bg-[var(--accent-muted)] text-text'
                          : 'bg-[color-mix(in_srgb,var(--text)_6%,transparent)] text-text-muted hover:text-text'
                      }`}
                    >
                      <span className="min-w-0 truncate">{desk.name}</span>
                      <span className="shrink-0 tabular-nums text-text-soft">
                        {index + 1}
                      </span>
                    </button>
                  )
                })}
              </div>
              {canCreateDesktop ? (
                <button
                  type="button"
                  className="type-description mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-text-muted transition-colors duration-[var(--duration-fast)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-text"
                  onClick={() => {
                    createDesktop()
                    setOpenPanel(null)
                  }}
                >
                  <UiIcon icon={faPlus} size="xs" />
                  New Desktop
                </button>
              ) : null}
            </MenubarPanel>
          ) : null}
        </div>
      </div>

      <div className="os-menubar-trailing relative flex items-center text-text-muted">
        <div className="os-menubar-cluster">
          <div className="relative">
            <button
              type="button"
              id={`${reactId}-theme`}
              aria-label={themeLabel}
              aria-expanded={openPanel === 'theme'}
              aria-controls={`${reactId}-theme-panel`}
              title={themeLabel}
              onClick={() => togglePanel('theme')}
              className="os-menubar-icon-btn"
            >
              <ThemeToggleIcon night={resolvedTheme === 'dark'} />
            </button>
            {openPanel === 'theme' ? (
              <MenubarPanel
                id={`${reactId}-theme-panel`}
                labelledBy={`${reactId}-theme`}
              >
                <p className="type-label mb-2 text-text-soft">Appearance</p>
                <div className="flex gap-1.5">
                  {(['light', 'dark', 'auto'] as const).map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={(event) => {
                        setThemePreference(pref, event)
                        setOpenPanel(null)
                      }}
                      className={`type-label flex-1 rounded-lg px-2 py-2 capitalize transition-colors duration-[var(--duration-fast)] ${
                        themePreference === pref
                          ? 'bg-[var(--accent-muted)] text-text'
                          : 'bg-[color-mix(in_srgb,var(--text)_6%,transparent)] text-text-muted hover:text-text'
                      }`}
                    >
                      {pref === 'auto' ? 'System' : pref}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="type-description mt-2 w-full rounded-lg px-2 py-1.5 text-left text-text-muted transition-colors duration-[var(--duration-fast)] hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)] hover:text-text"
                  onClick={() => {
                    setSettingsSection('appearance')
                    openApp('appearance')
                    setOpenPanel(null)
                  }}
                >
                  Open System Settings…
                </button>
              </MenubarPanel>
            ) : null}
          </div>
        </div>

        <div
          className="os-menubar-cluster os-menubar-cluster--status"
          aria-label="Status"
        >
          <span
            className="os-menubar-status-item"
            title="Wi-Fi status preview"
            aria-label="Wi-Fi status preview"
          >
            <UiIcon icon={faWifi} size="xs" />
          </span>
          <span
            className="os-menubar-status-item hidden sm:inline-flex"
            title="Bluetooth status preview"
            aria-label="Bluetooth status preview"
          >
            <UiIcon icon={faBluetooth} size="xs" />
          </span>
        </div>

        <div className="os-menubar-cluster">
          <div className="relative">
            <button
              type="button"
              id={`${reactId}-widgets`}
              aria-label="Widget Center"
              aria-expanded={openPanel === 'widgets'}
              aria-controls={`${reactId}-widgets-panel`}
              title="Widget Center"
              onClick={() => togglePanel('widgets')}
              className={`os-menubar-icon-btn ${
                openPanel === 'widgets' ? 'os-menubar-icon-btn--active' : ''
              }`}
            >
              <UiIcon icon={faTableCells} size="sm" />
            </button>
            {openPanel === 'widgets' ? (
              <WidgetCenter
                id={`${reactId}-widgets-panel`}
                labelledBy={`${reactId}-widgets`}
                onClose={() => setOpenPanel(null)}
              />
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              id={`${reactId}-notify`}
              aria-label={
                unreadCount > 0
                  ? `Notifications, ${unreadCount} unread`
                  : 'Notifications'
              }
              aria-expanded={openPanel === 'notify'}
              aria-controls={`${reactId}-notify-panel`}
              title="Notifications"
              onClick={() => togglePanel('notify')}
              className="os-menubar-icon-btn relative"
            >
              <UiIcon icon={faBell} size="sm" />
              {unreadCount > 0 ? (
                <span className="notification-badge" aria-hidden>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              ) : null}
            </button>
            {openPanel === 'notify' ? (
              <NotificationCenter
                id={`${reactId}-notify-panel`}
                labelledBy={`${reactId}-notify`}
                onClose={() => setOpenPanel(null)}
              />
            ) : null}
          </div>
        </div>

        <div className="os-menubar-cluster os-menubar-cluster--end">
          <time
            dateTime={now.toISOString()}
            className="type-menubar hidden tabular-nums text-text sm:inline"
          >
            {formatClock(now)}
          </time>

          <div className="relative">
            <button
              type="button"
              id={`${reactId}-cc`}
              aria-label="Control Center"
              aria-expanded={openPanel === 'control'}
              aria-controls={`${reactId}-cc-panel`}
              title="Control Center"
              onClick={() => togglePanel('control')}
              className={`os-menubar-icon-btn ${
                openPanel === 'control' ? 'os-menubar-icon-btn--active' : ''
              }`}
            >
              <UiIcon icon={faSliders} size="sm" />
            </button>
            {openPanel === 'control' ? (
              <ControlCenter
                id={`${reactId}-cc-panel`}
                labelledBy={`${reactId}-cc`}
                onClose={() => setOpenPanel(null)}
                onOpenWidgets={() => setOpenPanel('widgets')}
                onOpenNotifications={() => setOpenPanel('notify')}
              />
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}
