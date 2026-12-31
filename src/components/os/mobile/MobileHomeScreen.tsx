import { faCloudSun } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { site } from '../../../data/site'
import { useWeather } from '../../../hooks/useWeather'
import { APP_BY_ID } from '../../../os/apps'
import { ICON_APP } from '../../../os/designTokens'
import {
  MOBILE_HOME_APPS,
  mobileAppShortLabel,
} from '../../../os/mobileApps'
import { useOsSettings } from '../../../os/OsSettingsContext'
import type { AppId } from '../../../os/types'
import { weatherIconForCode } from '../../../os/weather/codes'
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
  const { desktop } = useOsSettings()
  const weather = useWeather()
  const unit = desktop.weatherTemperatureUnit
  const current = weather.snapshot?.current
  const tempDisplay = current
    ? `${Math.round(
        unit === 'fahrenheit'
          ? (current.temperature * 9) / 5 + 32
          : current.temperature,
      )}°`
    : unit === 'fahrenheit'
      ? '88°'
      : '31°'
  const weatherIcon = current
    ? weatherIconForCode(current.weatherCode, current.isDay)
    : faCloudSun
  const cityDisplay = weather.location?.name ?? site.locationShort

  return (
    <div
      className={`os-mobile-home${visible ? '' : ' os-mobile-home--hidden'}`}
      aria-hidden={visible ? undefined : true}
    >
      <div className="os-mobile-home-header">
        <div className="os-mobile-home-widgets-grid">
          <MobileGreeting />
          <button
            type="button"
            className="os-mobile-widgets-tile"
            aria-label="Widgets"
            onClick={onOpenWidgets}
          >
            <span className="os-mobile-widgets-tile-top" aria-hidden>
              <span className="os-mobile-widgets-sun-badge">
                <FontAwesomeIcon icon={weatherIcon} />
              </span>
              <span className="os-mobile-widgets-pill">Widgets</span>
            </span>
            <span className="os-mobile-widgets-tile-temp" aria-hidden>
              {tempDisplay}
            </span>
            <span className="os-mobile-widgets-tile-city" aria-hidden>
              {cityDisplay}
            </span>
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
