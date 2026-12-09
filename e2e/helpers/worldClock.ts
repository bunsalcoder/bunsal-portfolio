import type { Page } from '@playwright/test'
import { DEFAULT_WORLD_CLOCK_CITIES } from '../../src/os/worldClock/catalog'
import type { WorldClockCity } from '../../src/os/worldClock/types'

export function defaultWorldClockCities(): WorldClockCity[] {
  return DEFAULT_WORLD_CLOCK_CITIES.map((city) => ({ ...city }))
}

/** Seed desktop prefs with an explicit World Clock city list. */
export async function seedWorldClockCities(
  page: Page,
  cities: WorldClockCity[] = defaultWorldClockCities(),
) {
  await page.addInitScript((seed) => {
    try {
      const key = 'os-desktop-prefs'
      const raw = localStorage.getItem(key)
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
      localStorage.setItem(
        key,
        JSON.stringify({
          ...parsed,
          showWidgets: true,
          showWorldClockWidget: true,
          worldClockCities: seed,
        }),
      )
    } catch {
      // Ignore quota / private-mode failures in smoke setup.
    }
  }, cities)
}
