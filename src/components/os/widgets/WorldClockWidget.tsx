import {
  faChevronDown,
  faChevronUp,
  faMagnifyingGlass,
  faMoon,
  faPlus,
  faSun,
  faTrashCan,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useWorldClock } from '../../../hooks/useWorldClock'
import {
  catalogEntryToCity,
  searchWorldClockCatalog,
} from '../../../os/worldClock/catalog'
import { WORLD_CLOCK_MAX_CITIES } from '../../../os/worldClock/cities'
import type { WorldClockCityView } from '../../../os/worldClock/types'

function DayNightIcon({ isDaytime }: { isDaytime: boolean }) {
  return (
    <span
      className={`world-clock-daynight ${
        isDaytime ? 'world-clock-daynight--day' : 'world-clock-daynight--night'
      }`}
      title={isDaytime ? 'Daytime' : 'Nighttime'}
      aria-label={isDaytime ? 'Daytime' : 'Nighttime'}
    >
      <FontAwesomeIcon
        icon={isDaytime ? faSun : faMoon}
        className="text-[9px]"
        aria-hidden
      />
    </span>
  )
}

function CompactCityRow({ city }: { city: WorldClockCityView }) {
  return (
    <div className="world-clock-row">
      <div className="min-w-0">
        <p className="type-label truncate font-semibold text-text-primary">
          {city.city}
        </p>
        <p className="type-badge mt-0.5 truncate text-text-soft">
          {city.abbreviation}
          {city.dateDiffers ? ` · ${city.weekdayLabel} ${city.dateLabel}` : null}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <DayNightIcon isDaytime={city.isDaytime} />
        <p className="type-nav font-semibold tabular-nums text-text-primary">
          {city.timeLabel}
        </p>
      </div>
    </div>
  )
}

function ExpandedCityRow({
  city,
  index,
  total,
  onRemove,
  onMove,
}: {
  city: WorldClockCityView
  index: number
  total: number
  onRemove: (id: string) => void
  onMove: (id: string, direction: 'up' | 'down') => void
}) {
  return (
    <div className="world-clock-manage-row">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <DayNightIcon isDaytime={city.isDaytime} />
          <p className="type-nav truncate font-semibold text-text-primary">
            {city.city}
          </p>
        </div>
        <p className="type-badge mt-0.5 text-text-soft">
          {city.weekdayLabel} {city.dateLabel} · {city.abbreviation} ·{' '}
          {city.offsetLabel}
        </p>
      </div>
      <p className="type-window shrink-0 font-semibold tabular-nums text-text-primary">
        {city.timeLabel}
      </p>
      <div className="world-clock-manage-actions">
        <button
          type="button"
          className="weather-icon-btn"
          aria-label={`Move ${city.city} up`}
          disabled={index === 0}
          onClick={() => onMove(city.id, 'up')}
        >
          <FontAwesomeIcon icon={faChevronUp} className="text-[10px]" />
        </button>
        <button
          type="button"
          className="weather-icon-btn"
          aria-label={`Move ${city.city} down`}
          disabled={index >= total - 1}
          onClick={() => onMove(city.id, 'down')}
        >
          <FontAwesomeIcon icon={faChevronDown} className="text-[10px]" />
        </button>
        <button
          type="button"
          className="weather-icon-btn"
          aria-label={`Remove ${city.city}`}
          disabled={total <= 1}
          onClick={() => onRemove(city.id)}
        >
          <FontAwesomeIcon icon={faTrashCan} className="text-[10px]" />
        </button>
      </div>
    </div>
  )
}

export default function WorldClockWidget() {
  const clock = useWorldClock()
  const [expanded, setExpanded] = useState(false)
  const [manageOpen, setManageOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const searchInputId = useId()
  const rootRef = useRef<HTMLDivElement>(null)

  const results = useMemo(
    () => searchWorldClockCatalog(query, 8),
    [query],
  )

  useEffect(() => {
    if (!expanded && !manageOpen) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (target && rootRef.current?.contains(target)) return
      setExpanded(false)
      setManageOpen(false)
      setQuery('')
      setFeedback(null)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpanded(false)
        setManageOpen(false)
        setQuery('')
        setFeedback(null)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [expanded, manageOpen])

  const openExpanded = () => {
    setManageOpen(false)
    setExpanded(true)
  }

  const onWidgetKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openExpanded()
    }
  }

  const onSearchSubmit = (event: FormEvent) => {
    event.preventDefault()
    const first = results[0]
    if (!first) return
    const result = clock.addCity(catalogEntryToCity(first))
    if (!result.ok) {
      setFeedback(
        result.reason === 'duplicate'
          ? 'That timezone is already on the clock.'
          : `You can pin up to ${WORLD_CLOCK_MAX_CITIES} cities.`,
      )
      return
    }
    setFeedback(null)
    setQuery('')
  }

  const remainingHint =
    clock.cities.length >= WORLD_CLOCK_MAX_CITIES
      ? `Limit reached (${WORLD_CLOCK_MAX_CITIES})`
      : `${clock.cities.length} of ${WORLD_CLOCK_MAX_CITIES}`

  return (
    <div
      ref={rootRef}
      className="glass-widget os-widget os-widget--world-clock overflow-hidden rounded-[var(--radius-lg)] text-text"
    >
      <div
        className="world-clock-body p-3.5"
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-label="World Clock summary. Activate for full list and city management."
        onClick={openExpanded}
        onKeyDown={onWidgetKeyDown}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="type-badge font-medium tracking-wide text-text-soft uppercase">
              World Clock
            </p>
            <p className="type-description mt-1 text-text-secondary">
              {clock.cities.length}{' '}
              {clock.cities.length === 1 ? 'city' : 'cities'} · live local times
            </p>
          </div>
        </div>

        <div className="mt-3 space-y-2 border-t border-[var(--divider)] pt-2.5">
          {clock.compactViews.map((city) => (
            <CompactCityRow key={city.id} city={city} />
          ))}
          {clock.views.length > clock.compactViews.length ? (
            <p className="type-badge text-text-muted">
              +{clock.views.length - clock.compactViews.length} more
            </p>
          ) : null}
        </div>
      </div>

      <div className="weather-widget-actions flex items-center gap-1 border-t border-[var(--divider)] px-2 py-1.5">
        <button
          type="button"
          className="weather-chip-btn"
          onClick={(event) => {
            event.stopPropagation()
            setExpanded(false)
            setManageOpen((open) => !open)
            setFeedback(null)
          }}
        >
          <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
          Cities
        </button>
        <button
          type="button"
          className="weather-chip-btn ml-auto"
          onClick={(event) => {
            event.stopPropagation()
            openExpanded()
          }}
        >
          Details
        </button>
      </div>

      {manageOpen ? (
        <div
          className="weather-setup"
          role="dialog"
          aria-label="Manage world clock cities"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="type-label text-text-soft">Cities</p>
              <p className="type-description mt-1 text-text-secondary">
                Search curated timezones. Duplicates of the same zone are
                blocked. {remainingHint}.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close city manager"
              className="weather-icon-btn"
              onClick={() => {
                setManageOpen(false)
                setQuery('')
                setFeedback(null)
              }}
            >
              <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
            </button>
          </div>

          <form className="mt-2.5" onSubmit={onSearchSubmit}>
            <label className="sr-only" htmlFor={searchInputId}>
              Search city or timezone
            </label>
            <div className="world-clock-search">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="world-clock-search-icon"
                aria-hidden
              />
              <input
                id={searchInputId}
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setFeedback(null)
                }}
                placeholder="City or timezone"
                autoComplete="off"
                className="weather-search-input world-clock-search-input"
              />
            </div>
          </form>

          {feedback ? (
            <p className="type-badge mt-2 text-[var(--warning)]">{feedback}</p>
          ) : null}

          {query.trim() && results.length === 0 ? (
            <p className="type-badge mt-2 text-text-muted">No matching cities.</p>
          ) : null}

          {results.length > 0 ? (
            <ul className="weather-search-results mt-2">
              {results.map((entry) => {
                const already = clock.includesTimezone(entry.timezone)
                return (
                  <li key={`${entry.city}-${entry.timezone}`}>
                    <button
                      type="button"
                      className="weather-search-result"
                      disabled={already || clock.cities.length >= WORLD_CLOCK_MAX_CITIES}
                      onClick={() => {
                        const result = clock.addCity(catalogEntryToCity(entry))
                        if (!result.ok) {
                          setFeedback(
                            result.reason === 'duplicate'
                              ? 'That timezone is already on the clock.'
                              : `You can pin up to ${WORLD_CLOCK_MAX_CITIES} cities.`,
                          )
                          return
                        }
                        setFeedback(null)
                        setQuery('')
                      }}
                    >
                      <span className="type-nav font-semibold text-text-primary">
                        {entry.city}
                        {already ? ' · Added' : null}
                      </span>
                      <span className="type-badge text-text-muted">
                        {entry.region} · {entry.timezone}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : null}

          <div className="world-clock-manage-list mt-3 space-y-1.5 border-t border-[var(--divider)] pt-2.5">
            {clock.views.map((city, index) => (
              <ExpandedCityRow
                key={city.id}
                city={city}
                index={index}
                total={clock.views.length}
                onRemove={clock.removeCity}
                onMove={clock.moveCity}
              />
            ))}
          </div>
        </div>
      ) : null}

      {expanded && !manageOpen ? (
        <div
          className="weather-detail"
          role="dialog"
          aria-label="World Clock details"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="weather-detail-header">
            <div className="min-w-0">
              <p className="type-window font-semibold text-text-primary">
                World Clock
              </p>
              <p className="type-label mt-0.5 text-text-soft">
                Times use your system clock with IANA zones (DST-aware).
              </p>
            </div>
            <button
              type="button"
              aria-label="Close world clock details"
              className="weather-icon-btn"
              onClick={() => setExpanded(false)}
            >
              <FontAwesomeIcon icon={faXmark} className="text-[12px]" />
            </button>
          </header>

          <div className="weather-detail-body scrollbar-thin">
            <section className="weather-detail-section">
              <h3 className="weather-detail-heading">Cities</h3>
              <div className="space-y-2">
                {clock.views.map((city) => (
                  <div key={city.id} className="world-clock-detail-row">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <DayNightIcon isDaytime={city.isDaytime} />
                        <p className="type-nav truncate font-semibold text-text-primary">
                          {city.city}
                        </p>
                      </div>
                      <p className="type-badge mt-0.5 text-text-soft">
                        {city.weekdayLabel} {city.dateLabel}
                        {city.region ? ` · ${city.region}` : null}
                      </p>
                      <p className="type-badge text-text-muted">
                        {city.abbreviation} · {city.offsetLabel}
                      </p>
                    </div>
                    <p className="text-[1.25rem] leading-none font-semibold tracking-tight tabular-nums text-text-primary">
                      {city.timeLabel}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : null}
    </div>
  )
}
