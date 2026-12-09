import MacDockIcon from '../icons/MacDockIcon'
import {
  APP_BY_ID,
  DESKTOP_SHORTCUT_LABELS,
  DESKTOP_SHORTCUTS,
  SIDE_NAV_ORDER,
} from '../../../os/apps'
import { useOsSettings } from '../../../os/OsSettingsContext'
import { useWindowManager } from '../../../os/WindowManagerContext'
import type { DesktopIconSize } from '../../../os/types'

const ICON_PX: Record<DesktopIconSize, number> = {
  sm: 44,
  md: 52,
  lg: 60,
}

export default function SideNav({
  onOpenSpotlight,
  onToggleLaunchpad,
  launchpadOpen = false,
}: {
  onOpenSpotlight: () => void
  onToggleLaunchpad: () => void
  launchpadOpen?: boolean
}) {
  const { windows, toggleApp, isActive } = useWindowManager()
  const { desktop } = useOsSettings()
  const iconSize = ICON_PX[desktop.desktopIconSize]

  return (
    <>
      {desktop.showDesktopShortcuts ? (
        <nav
          aria-label="Desktop apps"
          className="os-layer-desktop-icons os-desktop-shortcuts absolute top-6 left-4 flex flex-col gap-3 max-lg:hidden xl:left-5"
        >
          {DESKTOP_SHORTCUTS.map((id) => {
            const app = APP_BY_ID[id]
            const win = windows[id]
            const running = win.open
            const active = isActive(id)
            const label = DESKTOP_SHORTCUT_LABELS[id]

            return (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={running}
                onClick={() => toggleApp(id)}
                className={`group flex w-[4.75rem] flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:scale-[1.04] active:scale-[0.97] ${
                  active
                    ? 'bg-[color-mix(in_srgb,var(--text)_10%,transparent)]'
                    : 'hover:bg-[color-mix(in_srgb,var(--text)_6%,transparent)]'
                }`}
              >
                <span className="relative">
                  <MacDockIcon kind={app.macIcon} size={iconSize} />
                  {running ? (
                    <span
                      aria-hidden
                      className={`absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--accent)] transition-transform duration-[var(--duration-fast)] ${
                        active ? 'scale-125' : ''
                      }`}
                    />
                  ) : null}
                </span>
                <span className="type-label max-w-full truncate text-center text-text drop-shadow-[0_1px_2px_color-mix(in_srgb,var(--desktop-bg)_55%,transparent)] dark:drop-shadow-[0_1px_3px_color-mix(in_srgb,var(--desktop-bg)_85%,transparent)]">
                  {label}
                </span>
              </button>
            )
          })}
        </nav>
      ) : null}

      <nav
        aria-label="Apps"
        className="os-mobile-dock os-layer-dock glass-dock fixed bottom-3 left-1/2 z-[210] hidden max-w-[calc(100vw-1.5rem)] -translate-x-1/2 flex-row gap-1 overflow-x-auto rounded-[1.35rem] px-2.5 py-2 max-lg:flex"
      >
        <button
          type="button"
          title="Launchpad"
          aria-label="Launchpad"
          aria-pressed={launchpadOpen}
          onClick={onToggleLaunchpad}
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.9rem] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:scale-[1.04] active:scale-[0.96] ${
            launchpadOpen
              ? 'ring-1 ring-[color-mix(in_srgb,var(--accent)_55%,transparent)]'
              : ''
          }`}
        >
          <MacDockIcon kind="launchpad" size={40} />
        </button>
        <button
          type="button"
          title="Search"
          aria-label="Search"
          onClick={onOpenSpotlight}
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.9rem] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:scale-[1.04] active:scale-[0.96]"
        >
          <MacDockIcon kind="search" size={40} />
        </button>
        {SIDE_NAV_ORDER.map((id) => {
          const app = APP_BY_ID[id]
          const win = windows[id]
          const running = win.open
          const active = isActive(id)

          return (
            <button
              key={id}
              type="button"
              title={app.title}
              aria-label={app.title}
              aria-pressed={running}
              onClick={() => toggleApp(id)}
              className={`relative flex h-11 w-11 items-center justify-center rounded-[0.9rem] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] hover:scale-[1.04] active:scale-[0.96] ${
                active
                  ? 'ring-1 ring-[color-mix(in_srgb,var(--accent)_55%,transparent)]'
                  : ''
              }`}
            >
              <MacDockIcon kind={app.macIcon} size={40} />
              <span
                aria-hidden
                className={`absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--accent)] transition-opacity duration-[var(--duration-fast)] ${
                  running ? 'opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          )
        })}
      </nav>
    </>
  )
}
