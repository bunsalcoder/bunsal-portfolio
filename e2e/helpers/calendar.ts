import type { Page } from '@playwright/test'
import type { CalendarEvent } from '../../src/os/calendar/types'

export const CALENDAR_STORAGE_KEY = 'os-calendar'

/** Seed the dedicated calendar store (events stay separate from desktop prefs). */
export async function seedCalendarStore(
  page: Page,
  events: CalendarEvent[] = [],
  remindersEnabled = false,
) {
  await page.addInitScript(
    ({ key, payload }) => {
      try {
        localStorage.setItem(key, JSON.stringify(payload))
      } catch {
        // Ignore quota / private-mode failures in smoke setup.
      }
    },
    {
      key: CALENDAR_STORAGE_KEY,
      payload: {
        version: 1,
        events,
        remindersEnabled,
      },
    },
  )
}

/** Ensure Calendar widget visibility is on in desktop prefs. */
export async function seedCalendarWidgetVisible(page: Page) {
  await page.addInitScript(() => {
    try {
      const key = 'os-desktop-prefs'
      const raw = localStorage.getItem(key)
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
      localStorage.setItem(
        key,
        JSON.stringify({
          ...parsed,
          showWidgets: true,
          showCalendarWidget: true,
          // Keep Widget Center quieter for calendar interaction tests.
          showWeatherWidget: false,
        }),
      )
    } catch {
      // Ignore quota / private-mode failures in smoke setup.
    }
  })
}

/**
 * Clear calendar events once per browser context (first document load only).
 * Uses sessionStorage so a later page.reload() can verify persistence.
 */
export async function clearCalendarStore(page: Page) {
  await page.addInitScript((key) => {
    try {
      const flag = 'bunsal-calendar-smoke-cleared'
      if (sessionStorage.getItem(flag) === '1') return
      sessionStorage.setItem(flag, '1')
      localStorage.removeItem(key)
    } catch {
      // Ignore.
    }
  }, CALENDAR_STORAGE_KEY)
}
