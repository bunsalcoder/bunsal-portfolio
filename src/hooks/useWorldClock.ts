/**
 * World Clock city list + shared ticker for the desktop widget.
 */

import { useCallback, useMemo } from 'react'
import { useOsSettings } from '../os/OsSettingsContext'
import {
  addWorldClockCity,
  hasWorldClockTimezone,
  moveWorldClockCity,
  removeWorldClockCity,
  WORLD_CLOCK_COMPACT_LIMIT,
} from '../os/worldClock/cities'
import { buildCityViews } from '../os/worldClock/format'
import type { WorldClockCity } from '../os/worldClock/types'
import { useNow } from './useNow'

export function useWorldClock() {
  const { desktop, setDesktop } = useOsSettings()
  const now = useNow(1000)
  const cities = desktop.worldClockCities

  const visitorTimeZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    [],
  )

  const views = useMemo(
    () => buildCityViews(cities, now, visitorTimeZone, { withSeconds: true }),
    [cities, now, visitorTimeZone],
  )

  const compactViews = useMemo(
    () =>
      buildCityViews(
        cities.slice(0, WORLD_CLOCK_COMPACT_LIMIT),
        now,
        visitorTimeZone,
        { withSeconds: false },
      ),
    [cities, now, visitorTimeZone],
  )

  const setCities = useCallback(
    (next: WorldClockCity[]) => {
      setDesktop('worldClockCities', next)
    },
    [setDesktop],
  )

  const addCity = useCallback(
    (city: WorldClockCity) => {
      const result = addWorldClockCity(cities, city)
      if (!result.ok) return result
      setCities(result.cities)
      return result
    },
    [cities, setCities],
  )

  const removeCity = useCallback(
    (id: string) => {
      setCities(removeWorldClockCity(cities, id))
    },
    [cities, setCities],
  )

  const moveCity = useCallback(
    (id: string, direction: 'up' | 'down') => {
      setCities(moveWorldClockCity(cities, id, direction))
    },
    [cities, setCities],
  )

  const includesTimezone = useCallback(
    (timezone: string) => hasWorldClockTimezone(cities, timezone),
    [cities],
  )

  return {
    now,
    cities,
    views,
    compactViews,
    visitorTimeZone,
    addCity,
    removeCity,
    moveCity,
    includesTimezone,
  }
}
