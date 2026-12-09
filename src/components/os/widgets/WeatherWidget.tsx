import {
  faArrowsRotate,
  faLocationCrosshairs,
  faMagnifyingGlass,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useWeather } from '../../../hooks/useWeather'
import { useOsSettings } from '../../../os/OsSettingsContext'
import {
  describeWeatherCode,
  weatherCategoryLabel,
  weatherIconForCode,
} from '../../../os/weather/codes'
import {
  formatHumidity,
  formatTemperature,
  formatWindSpeedKmh,
} from '../../../os/weather/units'
import { selectUpcomingHours } from '../../../services/weather'
import type { WeatherSnapshot } from '../../../os/weather/types'

function formatClock(iso: string) {
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return '—'
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatWeekday(isoDate: string) {
  const date = new Date(`${isoDate}T12:00:00`)
  if (!Number.isFinite(date.getTime())) return isoDate
  return date.toLocaleDateString(undefined, { weekday: 'short' })
}

function formatHourLabel(iso: string) {
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return '—'
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
  })
}

function locationLabel(snapshot: WeatherSnapshot | null, fallbackName: string) {
  if (!snapshot) return fallbackName
  const { name, country, admin1 } = snapshot.location
  if (snapshot.location.source === 'geolocation') return name
  const region =
    admin1 && admin1.toLowerCase() !== name.toLowerCase() ? admin1 : null
  if (region && country) return `${name}, ${region}`
  if (country) return `${name}, ${country}`
  if (region) return `${name}, ${region}`
  return name
}

function WeatherDetailPanel({
  snapshot,
  unit,
  onClose,
}: {
  snapshot: WeatherSnapshot
  unit: 'celsius' | 'fahrenheit'
  onClose: () => void
}) {
  const hours = selectUpcomingHours(snapshot.hourly, 12)
  const today = snapshot.daily[0]
  const days = snapshot.daily.slice(0, 7)

  return (
    <div
      className="weather-detail"
      role="dialog"
      aria-label="Weather details"
    >
      <header className="weather-detail-header">
        <div className="min-w-0">
          <p className="type-window font-semibold text-text-primary">
            {locationLabel(snapshot, snapshot.location.name)}
          </p>
          <p className="type-label mt-0.5 text-text-soft">
            {weatherCategoryLabel(snapshot.current.weatherCode)} · Updated{' '}
            {formatClock(snapshot.fetchedAt)}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close weather details"
          className="weather-icon-btn"
          onClick={onClose}
        >
          <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
        </button>
      </header>

      <div className="weather-detail-body scrollbar-thin">
        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Details</h3>
          <div className="weather-detail-grid">
            <div>
              <p className="type-badge text-text-soft">Feels like</p>
              <p className="type-nav font-semibold tabular-nums text-text-primary">
                {formatTemperature(snapshot.current.apparentTemperature, unit)}
              </p>
            </div>
            <div>
              <p className="type-badge text-text-soft">Humidity</p>
              <p className="type-nav font-semibold tabular-nums text-text-primary">
                {formatHumidity(snapshot.current.humidity)}
              </p>
            </div>
            <div>
              <p className="type-badge text-text-soft">Wind</p>
              <p className="type-nav font-semibold tabular-nums text-text-primary">
                {formatWindSpeedKmh(snapshot.current.windSpeed)}
              </p>
            </div>
            <div>
              <p className="type-badge text-text-soft">Precip</p>
              <p className="type-nav font-semibold tabular-nums text-text-primary">
                {snapshot.current.precipitation.toFixed(1)} mm
              </p>
            </div>
            {today ? (
              <>
                <div>
                  <p className="type-badge text-text-soft">Sunrise</p>
                  <p className="type-nav font-semibold tabular-nums text-text-primary">
                    {formatClock(today.sunrise)}
                  </p>
                </div>
                <div>
                  <p className="type-badge text-text-soft">Sunset</p>
                  <p className="type-nav font-semibold tabular-nums text-text-primary">
                    {formatClock(today.sunset)}
                  </p>
                </div>
              </>
            ) : null}
          </div>
        </section>

        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">Hourly</h3>
          <div className="weather-hourly">
            {hours.map((hour) => {
              const icon = weatherIconForCode(
                hour.weatherCode,
                snapshot.current.isDay,
              )
              return (
                <div key={hour.time} className="weather-hourly-item">
                  <p className="type-badge text-text-soft">
                    {formatHourLabel(hour.time)}
                  </p>
                  <FontAwesomeIcon
                    icon={icon}
                    className="weather-hourly-icon"
                    aria-hidden
                  />
                  <p className="type-label font-semibold tabular-nums text-text-primary">
                    {formatTemperature(hour.temperature, unit, {
                      withUnit: false,
                    })}
                  </p>
                  <p className="type-badge tabular-nums text-text-muted">
                    {Math.round(hour.precipitationProbability)}%
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        <section className="weather-detail-section">
          <h3 className="weather-detail-heading">7-day</h3>
          <div className="weather-daily">
            {days.map((day, index) => {
              const icon = weatherIconForCode(day.weatherCode)
              return (
                <div key={day.date} className="weather-daily-row">
                  <p className="weather-daily-day type-label text-text-secondary">
                    {index === 0 ? 'Today' : formatWeekday(day.date)}
                  </p>
                  <FontAwesomeIcon
                    icon={icon}
                    className="weather-daily-icon"
                    title={describeWeatherCode(day.weatherCode).label}
                    aria-hidden
                  />
                  <p className="weather-daily-temps type-label tabular-nums text-text-primary">
                    <span className="font-semibold">
                      {formatTemperature(day.temperatureMax, unit, {
                        withUnit: false,
                      })}
                    </span>
                    <span className="text-text-muted">
                      {' '}
                      /{' '}
                      {formatTemperature(day.temperatureMin, unit, {
                        withUnit: false,
                      })}
                    </span>
                  </p>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

export default function WeatherWidget() {
  const { desktop } = useOsSettings()
  const unit = desktop.weatherTemperatureUnit
  const weather = useWeather()
  const [expanded, setExpanded] = useState(false)
  const [setupOpen, setSetupOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchInputId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const searchTimerRef = useRef<number | null>(null)

  const hasData = Boolean(weather.snapshot)
  const showSetup =
    setupOpen ||
    weather.status === 'empty' ||
    (!hasData && weather.status === 'error')

  useEffect(() => {
    if (!expanded && !setupOpen) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (target && rootRef.current?.contains(target)) return
      setExpanded(false)
      if (weather.status !== 'empty') setSetupOpen(false)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpanded(false)
        if (weather.status !== 'empty') setSetupOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded, setupOpen, weather.status])

  useEffect(() => {
    return () => {
      if (searchTimerRef.current !== null) {
        window.clearTimeout(searchTimerRef.current)
      }
    }
  }, [])

  const onQueryChange = (value: string) => {
    setQuery(value)
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current)
    }
    searchTimerRef.current = window.setTimeout(() => {
      void weather.searchCity(value)
    }, 280)
  }

  const onSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (searchTimerRef.current !== null) {
      window.clearTimeout(searchTimerRef.current)
    }
    void weather.searchCity(query)
  }

  const today = weather.snapshot?.daily[0]
  const conditionLabel = weather.snapshot
    ? weatherCategoryLabel(weather.snapshot.current.weatherCode)
    : null
  const conditionIcon = weather.snapshot
    ? weatherIconForCode(
        weather.snapshot.current.weatherCode,
        weather.snapshot.current.isDay,
      )
    : null

  const statusMessage = (() => {
    if (weather.status === 'loading' && !hasData) return 'Loading weather…'
    if (weather.error && !hasData) return weather.error.message
    if (weather.stale && weather.error) {
      return 'Showing cached weather — may be outdated.'
    }
    return null
  })()

  const openDetails = () => {
    if (!weather.snapshot) return
    setSetupOpen(false)
    setExpanded(true)
  }

  const onWidgetKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (hasData) openDetails()
      else setSetupOpen(true)
    }
  }

  return (
    <div
      ref={rootRef}
      className="glass-widget os-widget os-widget--weather overflow-hidden rounded-[var(--radius-lg)] text-text"
    >
      <div
        className="weather-widget-body p-3.5"
        role={hasData ? 'button' : undefined}
        tabIndex={hasData ? 0 : undefined}
        aria-expanded={hasData ? expanded : undefined}
        aria-label={
          hasData
            ? 'Weather summary. Activate for hourly and 7-day forecast.'
            : undefined
        }
        onClick={hasData ? openDetails : undefined}
        onKeyDown={hasData ? onWidgetKeyDown : undefined}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="type-badge font-medium tracking-wide text-text-soft uppercase">
              Weather
            </p>
            {hasData && weather.snapshot ? (
              <>
                <p className="type-nav mt-1.5 truncate font-semibold text-text-primary">
                  {locationLabel(
                    weather.snapshot,
                    weather.location?.name ?? 'Weather',
                  )}
                </p>
                <p className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-[1.65rem] leading-none font-semibold tracking-tight tabular-nums text-text-primary">
                    {formatTemperature(
                      weather.snapshot.current.temperature,
                      unit,
                      { withUnit: false },
                    )}
                  </span>
                  <span className="type-description text-text-secondary">
                    {conditionLabel}
                  </span>
                </p>
              </>
            ) : (
              <>
                <p className="type-nav mt-1.5 font-semibold text-text-primary">
                  Set location
                </p>
                <p className="type-description mt-1 text-text-secondary">
                  {statusMessage ??
                    'Choose a city or allow location access.'}
                </p>
              </>
            )}
          </div>
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[color-mix(in_srgb,var(--text)_8%,transparent)] text-text-muted"
            aria-hidden
          >
            {conditionIcon ? (
              <FontAwesomeIcon icon={conditionIcon} className="text-[16px]" />
            ) : (
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="text-[14px]"
              />
            )}
          </span>
        </div>

        {hasData && weather.snapshot ? (
          <div className="mt-3 space-y-1.5 border-t border-[var(--divider)] pt-2.5">
            <p className="type-label text-text-secondary">
              Feels {formatTemperature(
                weather.snapshot.current.apparentTemperature,
                unit,
              )}
              {today
                ? ` · H ${formatTemperature(today.temperatureMax, unit, {
                    withUnit: false,
                  })} / L ${formatTemperature(today.temperatureMin, unit, {
                    withUnit: false,
                  })}`
                : null}
            </p>
            <p className="type-label text-text-soft">
              Humidity {formatHumidity(weather.snapshot.current.humidity)} ·
              Wind {formatWindSpeedKmh(weather.snapshot.current.windSpeed)}
            </p>
            {weather.stale ? (
              <p className="type-badge text-[var(--warning)]">
                Cached · may be outdated
              </p>
            ) : null}
          </div>
        ) : null}

        {(weather.status === 'loading' || weather.status === 'refreshing') &&
        hasData ? (
          <p className="type-badge mt-2 text-text-muted">Refreshing…</p>
        ) : null}
      </div>

      <div className="weather-widget-actions flex items-center gap-1 border-t border-[var(--divider)] px-2 py-1.5">
        <button
          type="button"
          className="weather-chip-btn"
          onClick={(event) => {
            event.stopPropagation()
            setExpanded(false)
            setSetupOpen((open) => !open)
          }}
        >
          <FontAwesomeIcon icon={faMagnifyingGlass} className="text-[10px]" />
          City
        </button>
        <button
          type="button"
          className="weather-chip-btn"
          onClick={(event) => {
            event.stopPropagation()
            void weather.useDeviceLocation()
          }}
        >
          <FontAwesomeIcon
            icon={faLocationCrosshairs}
            className="text-[10px]"
          />
          Locate
        </button>
        <button
          type="button"
          className="weather-chip-btn ml-auto"
          aria-label="Refresh weather"
          disabled={!weather.location || weather.status === 'loading'}
          onClick={(event) => {
            event.stopPropagation()
            void weather.refresh()
          }}
        >
          <FontAwesomeIcon icon={faArrowsRotate} className="text-[10px]" />
        </button>
      </div>

      {showSetup ? (
        <div
          className="weather-setup"
          role="dialog"
          aria-label="Choose weather location"
          onClick={(event) => event.stopPropagation()}
        >
          <p className="type-label text-text-soft">Location</p>
          <p className="type-description mt-1 text-text-secondary">
            Search for a city or use your current location once. Precise
            coordinates stay on this device only.
          </p>
          <form className="mt-2.5" onSubmit={onSearchSubmit}>
            <label className="sr-only" htmlFor={searchInputId}>
              Search city
            </label>
            <input
              id={searchInputId}
              type="search"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="City or place name"
              autoComplete="off"
              className="weather-search-input"
            />
          </form>
          {weather.searching ? (
            <p className="type-badge mt-2 text-text-muted">Searching…</p>
          ) : null}
          {weather.searchError ? (
            <p className="type-badge mt-2 text-[var(--error)]">
              {weather.searchError.message}
            </p>
          ) : null}
          {weather.searchResults.length > 0 ? (
            <ul className="weather-search-results mt-2">
              {weather.searchResults.map((result) => {
                const meta = [result.admin1, result.country]
                  .filter(Boolean)
                  .join(', ')
                return (
                  <li key={result.id}>
                    <button
                      type="button"
                      className="weather-search-result"
                      onClick={() => {
                        void weather.selectCity(result)
                        setSetupOpen(false)
                        setQuery('')
                        weather.clearSearch()
                      }}
                    >
                      <span className="type-nav font-semibold text-text-primary">
                        {result.name}
                      </span>
                      {meta ? (
                        <span className="type-badge text-text-muted">
                          {meta}
                        </span>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : null}
          <button
            type="button"
            className="weather-chip-btn mt-2.5 w-full justify-center"
            onClick={() => {
              void weather.useDeviceLocation()
              setSetupOpen(false)
            }}
          >
            <FontAwesomeIcon
              icon={faLocationCrosshairs}
              className="text-[10px]"
            />
            Use current location
          </button>
        </div>
      ) : null}

      {expanded && weather.snapshot && !showSetup ? (
        <div onClick={(event) => event.stopPropagation()}>
          <WeatherDetailPanel
            snapshot={weather.snapshot}
            unit={unit}
            onClose={() => setExpanded(false)}
          />
        </div>
      ) : null}
    </div>
  )
}
