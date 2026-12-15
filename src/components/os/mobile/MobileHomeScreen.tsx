import { APP_BY_ID } from '../../../os/apps'
import { ICON_APP } from '../../../os/designTokens'
import {
  MOBILE_HOME_APPS,
  mobileAppShortLabel,
} from '../../../os/mobileApps'
import type { AppId } from '../../../os/types'
import { useWindowManager } from '../../../os/WindowManagerContext'
import MacDockIcon from '../icons/MacDockIcon'
import MobileGreeting from './MobileGreeting'

type MobileHomeScreenProps = {
  onOpenApp: (id: AppId) => void
  onOpenWidgets: () => void
  visible: boolean
}

export default function MobileHomeScreen({
  onOpenApp,
  onOpenWidgets,
  visible,
}: MobileHomeScreenProps) {
  const { windows } = useWindowManager()

  return (
    <div
      className={`os-mobile-home${visible ? '' : ' os-mobile-home--hidden'}`}
      aria-hidden={visible ? undefined : true}
    >
      <div className="os-mobile-home-header">
        <div className="os-mobile-home-header-row">
          <MobileGreeting />
          <button
            type="button"
            className="os-mobile-widgets-entry"
            aria-label="Widgets"
            onClick={onOpenWidgets}
          >
            <MacDockIcon kind="widgets" size={ICON_APP.gridSm + 4} />
            <span className="os-mobile-widgets-entry-label">Widgets</span>
          </button>
        </div>
      </div>

      <div className="os-mobile-home-scroll">
        <div className="os-mobile-home-stage">
          <ul className="os-mobile-app-grid" aria-label="Applications">
            {MOBILE_HOME_APPS.map((id) => {
              const app = APP_BY_ID[id]
              const running = windows[id].open
              return (
                <li key={id} className="os-mobile-app-cell">
                  <button
                    type="button"
                    className="os-mobile-app-icon"
                    aria-label={mobileAppShortLabel(id)}
                    aria-pressed={running}
                    onClick={() => onOpenApp(id)}
                  >
                    <span className="os-mobile-app-glyph">
                      <MacDockIcon kind={app.macIcon} size={ICON_APP.home} />
                      {running ? (
                        <span className="os-mobile-app-running" aria-hidden />
                      ) : null}
                    </span>
                    <span className="os-mobile-app-label">
                      {mobileAppShortLabel(id)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
