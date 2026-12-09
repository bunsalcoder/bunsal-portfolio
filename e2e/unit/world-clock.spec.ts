import { expect, test } from '@playwright/test'
import {
  addWorldClockCity,
  getDefaultWorldClockCities,
  hasWorldClockTimezone,
  moveWorldClockCity,
  removeWorldClockCity,
  resolveWorldClockCities,
  sanitizeWorldClockCities,
} from '../../src/os/worldClock/cities'
import { catalogEntryToCity, searchWorldClockCatalog } from '../../src/os/worldClock/catalog'
import {
  buildCityView,
  calendarDateInTimezone,
  formatCityTime,
  formatUtcOffset,
  hourInTimezone,
  isDaytimeInTimezone,
} from '../../src/os/worldClock/format'
import { startVisibilityAwareInterval } from '../../src/os/worldClock/timer'
import type { WorldClockCity } from '../../src/os/worldClock/types'

test.describe('World Clock formatting (Intl / IANA)', () => {
  test('formats distinct local times for different IANA zones', () => {
    // Fixed instant: 2024-01-15T12:00:00.000Z
    const instant = new Date('2024-01-15T12:00:00.000Z')

    const phnom = formatCityTime(instant, 'Asia/Phnom_Penh')
    const london = formatCityTime(instant, 'Europe/London')
    const newYork = formatCityTime(instant, 'America/New_York')
    const tokyo = formatCityTime(instant, 'Asia/Tokyo')

    // Winter: Phnom Penh UTC+7 → 19:00; London UTC+0 → 12:00;
    // New York UTC-5 → 07:00; Tokyo UTC+9 → 21:00
    expect(phnom).toMatch(/7:00\s*PM/i)
    expect(london).toMatch(/12:00\s*PM/i)
    expect(newYork).toMatch(/7:00\s*AM/i)
    expect(tokyo).toMatch(/9:00\s*PM/i)
    expect(phnom).not.toEqual(london)
    expect(tokyo).not.toEqual(newYork)
  })

  test('applies daylight-saving transitions via Intl (no hardcoded offsets)', () => {
    // US Eastern: EST in January, EDT in July
    const winter = new Date('2024-01-15T17:00:00.000Z')
    const summer = new Date('2024-07-15T16:00:00.000Z')

    const winterOffset = formatUtcOffset(winter, 'America/New_York')
    const summerOffset = formatUtcOffset(summer, 'America/New_York')

    expect(winterOffset).toBe('UTC-05:00')
    expect(summerOffset).toBe('UTC-04:00')

    // London: GMT in January, BST in July
    expect(formatUtcOffset(winter, 'Europe/London')).toBe('UTC+00:00')
    expect(formatUtcOffset(summer, 'Europe/London')).toBe('UTC+01:00')

    // Phnom Penh has no DST — offset stable
    expect(formatUtcOffset(winter, 'Asia/Phnom_Penh')).toBe('UTC+07:00')
    expect(formatUtcOffset(summer, 'Asia/Phnom_Penh')).toBe('UTC+07:00')
  })

  test('derives day/night and calendar date from the target timezone', () => {
    // 2024-06-01 02:30 UTC → Tokyo 11:30 (day), New York 22:30 previous evening (night)
    const instant = new Date('2024-06-01T02:30:00.000Z')

    expect(hourInTimezone(instant, 'Asia/Tokyo')).toBe(11)
    expect(isDaytimeInTimezone(instant, 'Asia/Tokyo')).toBe(true)
    expect(hourInTimezone(instant, 'America/New_York')).toBe(22)
    expect(isDaytimeInTimezone(instant, 'America/New_York')).toBe(false)

    expect(calendarDateInTimezone(instant, 'Asia/Tokyo')).toBe('2024-06-01')
    expect(calendarDateInTimezone(instant, 'America/New_York')).toBe('2024-05-31')

    const view = buildCityView(
      {
        id: 'tokyo',
        city: 'Tokyo',
        timezone: 'Asia/Tokyo',
      },
      instant,
      'America/New_York',
    )
    expect(view.dateDiffers).toBe(true)
    expect(view.isDaytime).toBe(true)
    expect(view.offsetLabel).toBe('UTC+09:00')
  })
})

test.describe('World Clock city management', () => {
  const base = getDefaultWorldClockCities()

  test('starts with the default city list when nothing is stored', () => {
    const cities = resolveWorldClockCities(undefined)
    expect(cities.map((c) => c.timezone)).toEqual([
      'Asia/Phnom_Penh',
      'Europe/London',
      'America/New_York',
      'Asia/Tokyo',
    ])
  })

  test('adds cities and prevents duplicate timezones', () => {
    const paris: WorldClockCity = {
      id: 'paris',
      city: 'Paris',
      timezone: 'Europe/Paris',
      region: 'France',
    }
    const added = addWorldClockCity(base, paris)
    expect(added.ok).toBe(true)
    if (!added.ok) return
    expect(added.cities).toHaveLength(5)
    expect(hasWorldClockTimezone(added.cities, 'Europe/Paris')).toBe(true)

    const duplicate = addWorldClockCity(added.cities, {
      id: 'berlin-same-offset-zone-diff',
      city: 'Berlin',
      timezone: 'Europe/Paris',
    })
    expect(duplicate).toEqual({ ok: false, reason: 'duplicate' })

    // Boston shares America/New_York with the default New York entry.
    const bostonDup = addWorldClockCity(base, {
      id: 'boston',
      city: 'Boston',
      timezone: 'America/New_York',
    })
    expect(bostonDup).toEqual({ ok: false, reason: 'duplicate' })
  })

  test('removes and reorders cities', () => {
    const withoutLondon = removeWorldClockCity(base, 'europe-london')
    expect(withoutLondon.map((c) => c.city)).toEqual([
      'Phnom Penh',
      'New York',
      'Tokyo',
    ])

    const moved = moveWorldClockCity(base, 'asia-tokyo', 'up')
    expect(moved.map((c) => c.city)).toEqual([
      'Phnom Penh',
      'London',
      'Tokyo',
      'New York',
    ])

    const unchanged = moveWorldClockCity(base, 'asia-phnom-penh', 'up')
    expect(unchanged.map((c) => c.city)).toEqual(base.map((c) => c.city))
  })

  test('sanitizes persisted city payloads and drops invalid / duplicate zones', () => {
    const sanitized = sanitizeWorldClockCities([
      {
        id: 'ok',
        city: 'Sydney',
        timezone: 'Australia/Sydney',
        region: 'Australia',
      },
      {
        id: 'dup',
        city: 'Melbourne',
        timezone: 'Australia/Sydney',
      },
      {
        id: 'bad-zone',
        city: 'Nowhere',
        timezone: 'Not/A_Zone',
      },
      { city: 'Missing id', timezone: 'UTC' },
      null,
    ])

    expect(sanitized).toEqual([
      {
        id: 'ok',
        city: 'Sydney',
        timezone: 'Australia/Sydney',
        region: 'Australia',
      },
    ])

    expect(sanitizeWorldClockCities([])).toBeNull()
    expect(sanitizeWorldClockCities('nope')).toBeNull()
  })

  test('search finds cities by name, alias, and timezone', () => {
    const byAlias = searchWorldClockCatalog('nyc')
    expect(byAlias.some((entry) => entry.city === 'New York')).toBe(true)

    const byZone = searchWorldClockCatalog('Asia/Tokyo')
    expect(byZone[0]?.city).toBe('Tokyo')

    const city = catalogEntryToCity(byZone[0]!)
    expect(city.timezone).toBe('Asia/Tokyo')
    expect(city.id).toContain('tokyo')
  })
})

test.describe('World Clock shared timer', () => {
  test('starts one interval, pauses when hidden, and cleans up', () => {
    const timers = new Set<number>()
    let nextId = 1
    let ticks = 0
    let hidden = false
    const listeners = new Map<string, Set<() => void>>()

    const documentRef = {
      get hidden() {
        return hidden
      },
      addEventListener(type: string, listener: () => void) {
        const set = listeners.get(type) ?? new Set()
        set.add(listener)
        listeners.set(type, set)
      },
      removeEventListener(type: string, listener: () => void) {
        listeners.get(type)?.delete(listener)
      },
    } as Document

    const handle = startVisibilityAwareInterval(
      () => {
        ticks += 1
      },
      1000,
      {
        documentRef,
        setIntervalFn: ((fn: () => void) => {
          const id = nextId
          nextId += 1
          timers.add(id)
          void fn
          return id as unknown as number
        }) as typeof setInterval,
        clearIntervalFn: ((id: number) => {
          timers.delete(id)
        }) as typeof clearInterval,
      },
    )

    expect(ticks).toBe(1)
    expect(timers.size).toBe(1)

    hidden = true
    listeners.get('visibilitychange')?.forEach((listener) => listener())
    expect(timers.size).toBe(0)

    hidden = false
    listeners.get('visibilitychange')?.forEach((listener) => listener())
    expect(ticks).toBe(2)
    expect(timers.size).toBe(1)

    handle.stop()
    expect(timers.size).toBe(0)
    expect(listeners.get('visibilitychange')?.size ?? 0).toBe(0)
  })
})
