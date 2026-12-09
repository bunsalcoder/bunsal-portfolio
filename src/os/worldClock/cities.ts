import {
  DEFAULT_WORLD_CLOCK_CITIES,
  isSupportedTimezone,
} from './catalog'
import type { WorldClockCity } from './types'

export const WORLD_CLOCK_COMPACT_LIMIT = 3
export const WORLD_CLOCK_MAX_CITIES = 12

function isWorldClockCity(value: unknown): value is WorldClockCity {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.city === 'string' &&
    item.city.length > 0 &&
    typeof item.timezone === 'string' &&
    item.timezone.length > 0 &&
    isSupportedTimezone(item.timezone) &&
    (item.region === undefined || typeof item.region === 'string')
  )
}

/** Normalize stored city lists: drop invalids, dedupe by timezone, clamp size. */
export function sanitizeWorldClockCities(
  value: unknown,
): WorldClockCity[] | null {
  if (!Array.isArray(value)) return null

  const cities: WorldClockCity[] = []
  const seen = new Set<string>()

  for (const entry of value) {
    if (!isWorldClockCity(entry)) continue
    if (seen.has(entry.timezone)) continue
    seen.add(entry.timezone)
    cities.push({
      id: entry.id,
      city: entry.city,
      timezone: entry.timezone,
      ...(entry.region ? { region: entry.region } : {}),
    })
    if (cities.length >= WORLD_CLOCK_MAX_CITIES) break
  }

  return cities.length > 0 ? cities : null
}

export function getDefaultWorldClockCities(): WorldClockCity[] {
  return DEFAULT_WORLD_CLOCK_CITIES.map((city) => ({ ...city }))
}

export function resolveWorldClockCities(
  value: unknown,
): WorldClockCity[] {
  return sanitizeWorldClockCities(value) ?? getDefaultWorldClockCities()
}

export function hasWorldClockTimezone(
  cities: readonly WorldClockCity[],
  timezone: string,
): boolean {
  return cities.some((city) => city.timezone === timezone)
}

export type AddWorldClockCityResult =
  | { ok: true; cities: WorldClockCity[] }
  | { ok: false; reason: 'duplicate' | 'limit' }

export function addWorldClockCity(
  cities: readonly WorldClockCity[],
  next: WorldClockCity,
): AddWorldClockCityResult {
  if (hasWorldClockTimezone(cities, next.timezone)) {
    return { ok: false, reason: 'duplicate' }
  }
  if (cities.length >= WORLD_CLOCK_MAX_CITIES) {
    return { ok: false, reason: 'limit' }
  }
  return { ok: true, cities: [...cities, { ...next }] }
}

export function removeWorldClockCity(
  cities: readonly WorldClockCity[],
  id: string,
): WorldClockCity[] {
  return cities.filter((city) => city.id !== id)
}

export function moveWorldClockCity(
  cities: readonly WorldClockCity[],
  id: string,
  direction: 'up' | 'down',
): WorldClockCity[] {
  const index = cities.findIndex((city) => city.id === id)
  if (index < 0) return [...cities]
  const target = direction === 'up' ? index - 1 : index + 1
  if (target < 0 || target >= cities.length) return [...cities]
  const next = [...cities]
  const [item] = next.splice(index, 1)
  if (!item) return [...cities]
  next.splice(target, 0, item)
  return next
}
