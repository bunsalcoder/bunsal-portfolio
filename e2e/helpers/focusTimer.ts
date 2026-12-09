import type { Page } from '@playwright/test'

/**
 * Ensure Focus Timer widget visibility is on once per browser context.
 * Uses sessionStorage so a later page.reload() can verify preference persistence.
 */
export async function seedFocusTimerWidgetVisible(page: Page) {
  await page.addInitScript(() => {
    try {
      const flag = 'bunsal-focus-timer-smoke-seeded'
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
          showFocusTimerWidget: true,
        }),
      )
    } catch {
      // Ignore quota / private-mode failures in smoke setup.
    }
  })
}

/** Seed a short running Focus session for reload / expiry smoke paths. */
export async function seedFocusTimerRunningSession(
  page: Page,
  options: {
    remainingMs: number
    mode?: 'focus' | 'shortBreak' | 'longBreak'
    runId?: string
  },
) {
  const remainingMs = options.remainingMs
  const mode = options.mode ?? 'focus'
  const runId = options.runId ?? 'smoke-focus-run-1'
  await page.addInitScript(
    ({ remainingMs: rem, mode: sessionMode, runId: id }) => {
      try {
        const now = Date.now()
        const durationMs = Math.max(Math.abs(rem), 25 * 60_000)
        localStorage.setItem(
          'os-focus-timer',
          JSON.stringify({
            version: 1,
            preferences: {
              focusMinutes: 25,
              shortBreakMinutes: 5,
              longBreakMinutes: 15,
              sessionsBeforeLongBreak: 4,
              browserNotificationsEnabled: false,
            },
            session: {
              mode: sessionMode,
              status: 'running',
              remainingMs: Math.max(0, rem),
              deadlineMs: now + rem,
              durationMs,
              runId: id,
            },
            stats: {
              completedFocusSessions: 0,
              totalFocusMs: 0,
              cycleProgress: 0,
            },
            lastCompletedRunId: null,
            pendingNotification: null,
          }),
        )
      } catch {
        // Ignore quota / private-mode failures.
      }
    },
    { remainingMs, mode, runId },
  )
}
