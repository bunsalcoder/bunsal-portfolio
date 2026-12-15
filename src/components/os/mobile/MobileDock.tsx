import { useEffect, useState } from 'react'
import { APP_BY_ID } from '../../../os/apps'
import { ICON_APP } from '../../../os/designTokens'
import {
  mobileAppTitle,
  mobileDockAppsForWidth,
} from '../../../os/mobileApps'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MacDockIcon from '../icons/MacDockIcon'

/** Mobile dock icons sit between gridSm and dock for hit-target comfort. */
const MOBILE_DOCK_ICON = ICON_APP.dock - 4

type MobileDockProps = {
  onOpenLibrary: () => void
  onOpenSearch: () => void
  onOpenApp: (id: AppId) => void
  libraryOpen?: boolean
}

export default function MobileDock({
  onOpenLibrary,
  onOpenSearch,
  onOpenApp,
  libraryOpen = false,
}: MobileDockProps) {
  const { windows, isActive } = useWindowManager()
  const [dockApps, setDockApps] = useState<AppId[]>(() =>
    mobileDockAppsForWidth(
      typeof window === 'undefined' ? 390 : window.innerWidth,
    ),
  )

  useEffect(() => {
    const sync = () => setDockApps(mobileDockAppsForWidth(window.innerWidth))
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])

  return (
    <div className="os-mobile-dock-slot">
      <nav className="os-mobile-dock-bar" aria-label="Mobile Dock">
        <button
          type="button"
          className={`os-mobile-dock-item${libraryOpen ? ' os-mobile-dock-item--active' : ''}`}
          aria-label="App Library"
          aria-pressed={libraryOpen}
          onClick={onOpenLibrary}
        >
          <MacDockIcon kind="launchpad" size={MOBILE_DOCK_ICON} />
        </button>
        <button
          type="button"
          className="os-mobile-dock-item"
          aria-label="Search"
          onClick={onOpenSearch}
        >
          <MacDockIcon kind="search" size={MOBILE_DOCK_ICON} />
        </button>
        {dockApps.map((id) => {
          const app = APP_BY_ID[id]
          const running = windows[id].open
          const active = isActive(id) && !windows[id].minimized
          return (
            <button
              key={id}
              type="button"
              className={`os-mobile-dock-item${active ? ' os-mobile-dock-item--active' : ''}`}
              aria-label={mobileAppTitle(id)}
              aria-pressed={running}
              onClick={() => onOpenApp(id)}
            >
              <MacDockIcon kind={app.macIcon} size={MOBILE_DOCK_ICON} />
              <span
                aria-hidden
                className={`os-mobile-dock-dot${running ? ' os-mobile-dock-dot--on' : ''}`}
              />
            </button>
          )
        })}
      </nav>
    </div>
  )
}
