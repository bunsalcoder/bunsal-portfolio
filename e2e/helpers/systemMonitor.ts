import type { Page } from '@playwright/test'

/**
 * Ensure System Monitor widget visibility is on once per browser context.
 * Uses sessionStorage so a later page.reload() can verify preference persistence.
 */
export async function seedSystemMonitorWidgetVisible(page: Page) {
  await page.addInitScript(() => {
    try {
      const flag = 'bunsal-system-monitor-smoke-seeded'
      if (sessionStorage.getItem(flag) === '1') return
      sessionStorage.setItem(flag, '1')
      const key = 'os-desktop-prefs'
      const raw = localStorage.getItem(key)
      const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {}
      localStorage.setItem(
        key,
        JSON.stringify({
          ...parsed,
          showWidgets: true,
          showSystemMonitorWidget: true,
        }),
      )
    } catch {
      // Ignore quota / private-mode failures in smoke setup.
    }
  })
}
