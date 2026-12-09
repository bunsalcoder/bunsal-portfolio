import { expect, test } from '@playwright/test'
import {
  clearPendingNotification,
  createEmptyFocusTimerStore,
  deriveRemainingMs,
  durationMsForMode,
  formatCountdown,
  formatTotalFocusTime,
  pauseTimer,
  progressRatio,
  recommendNextMode,
  reconcileFocusTimer,
  resetTimer,
  resumeTimer,
  sanitizeFocusTimerStore,
  sanitizePreferences,
  startTimer,
  switchMode,
  updatePreferences,
  validatePreferencesInput,
  MS_PER_MINUTE,
} from '../../src/os/focusTimer'
import { buildCompletionNotification } from '../../src/os/focusTimer/notifications'
import {
  DEFAULT_DESKTOP_PREFERENCES,
  type DesktopPreferences,
} from '../../src/os/types'
import {
  DEFAULT_WIDGET_CENTER_ORDER,
  sanitizeWidgetCenterOrder,
} from '../../src/os/widgets/center'

test.describe('Focus Timer preferences', () => {
  test('validates duration ranges', () => {
    expect(validatePreferencesInput({ focusMinutes: 25 })).toBeNull()
    expect(validatePreferencesInput({ focusMinutes: 0 })).toBe(
      'focus_out_of_range',
    )
    expect(validatePreferencesInput({ focusMinutes: 121 })).toBe(
      'focus_out_of_range',
    )
    expect(validatePreferencesInput({ shortBreakMinutes: 0 })).toBe(
      'short_break_out_of_range',
    )
    expect(validatePreferencesInput({ longBreakMinutes: 91 })).toBe(
      'long_break_out_of_range',
    )
    expect(validatePreferencesInput({ sessionsBeforeLongBreak: 1 })).toBe(
      'sessions_out_of_range',
    )
    expect(validatePreferencesInput({ sessionsBeforeLongBreak: 4 })).toBeNull()
  })

  test('sanitizes invalid preference payloads', () => {
    const prefs = sanitizePreferences({
      focusMinutes: 999,
      shortBreakMinutes: -3,
      longBreakMinutes: 'nope',
      sessionsBeforeLongBreak: 100,
      browserNotificationsEnabled: 1,
    })
    expect(prefs.focusMinutes).toBe(120)
    expect(prefs.shortBreakMinutes).toBe(1)
    expect(prefs.longBreakMinutes).toBe(15)
    expect(prefs.sessionsBeforeLongBreak).toBe(12)
    expect(prefs.browserNotificationsEnabled).toBe(false)
  })
})

test.describe('Focus Timer controls', () => {
  test('start, pause, resume, and reset keep deadline-based remaining time', () => {
    let store = createEmptyFocusTimerStore()
    const t0 = 1_000_000

    store = startTimer(store, t0)
    expect(store.session.status).toBe('running')
    expect(store.session.deadlineMs).toBe(t0 + 25 * MS_PER_MINUTE)
    expect(store.session.runId).toBeTruthy()

    const t1 = t0 + 10_000
    expect(deriveRemainingMs(store.session, t1)).toBe(25 * MS_PER_MINUTE - 10_000)

    store = pauseTimer(store, t1)
    expect(store.session.status).toBe('paused')
    expect(store.session.deadlineMs).toBeNull()
    expect(store.session.remainingMs).toBe(25 * MS_PER_MINUTE - 10_000)

    const t2 = t1 + 60_000
    store = resumeTimer(store, t2)
    expect(store.session.status).toBe('running')
    expect(store.session.deadlineMs).toBe(t2 + (25 * MS_PER_MINUTE - 10_000))

    store = resetTimer(store)
    expect(store.session.status).toBe('idle')
    expect(store.session.remainingMs).toBe(25 * MS_PER_MINUTE)
    expect(store.session.runId).toBeNull()
    expect(store.stats.completedFocusSessions).toBe(0)
  })

  test('mode switching does not count incomplete sessions', () => {
    let store = createEmptyFocusTimerStore()
    store = startTimer(store, 5_000)
    store = switchMode(store, 'shortBreak')
    expect(store.session.mode).toBe('shortBreak')
    expect(store.session.status).toBe('idle')
    expect(store.stats.completedFocusSessions).toBe(0)
    expect(store.stats.totalFocusMs).toBe(0)
    expect(store.session.remainingMs).toBe(5 * MS_PER_MINUTE)
  })

  test('progress ratio derives from remaining duration', () => {
    let store = createEmptyFocusTimerStore()
    const t0 = 1000
    store = startTimer(store, t0)
    const half = t0 + (25 * MS_PER_MINUTE) / 2
    expect(progressRatio(store.session, half)).toBeCloseTo(0.5, 5)
  })
})

test.describe('Focus Timer completion and cycle', () => {
  test('expires exactly once and counts a completed focus session', () => {
    let store = createEmptyFocusTimerStore()
    const t0 = 10_000
    store = startTimer(store, t0)
    const runId = store.session.runId
    expect(runId).toBeTruthy()

    const expired = t0 + 25 * MS_PER_MINUTE + 500
    const first = reconcileFocusTimer(store, expired)
    expect(first.completion).not.toBeNull()
    expect(first.completion?.mode).toBe('focus')
    expect(first.completion?.runId).toBe(runId)
    expect(first.store.stats.completedFocusSessions).toBe(1)
    expect(first.store.stats.totalFocusMs).toBe(25 * MS_PER_MINUTE)
    expect(first.store.stats.cycleProgress).toBe(1)
    expect(first.store.lastCompletedRunId).toBe(runId)
    expect(first.store.pendingNotification?.runId).toBe(runId)
    expect(first.store.session.mode).toBe('shortBreak')

    const second = reconcileFocusTimer(first.store, expired + 1_000)
    expect(second.completion).toBeNull()
    expect(second.store.stats.completedFocusSessions).toBe(1)

    // Same expired running payload with lastCompletedRunId already set.
    const duplicate = reconcileFocusTimer(
      {
        ...store,
        lastCompletedRunId: runId!,
      },
      expired + 2_000,
    )
    expect(duplicate.completion).toBeNull()
    expect(duplicate.store.stats.completedFocusSessions).toBe(0)
  })

  test('recommends long break after four focus sessions', () => {
    let store = createEmptyFocusTimerStore()
    store = {
      ...store,
      stats: {
        completedFocusSessions: 3,
        totalFocusMs: 3 * 25 * MS_PER_MINUTE,
        cycleProgress: 3,
      },
    }

    const t0 = 50_000
    store = startTimer(store, t0)
    const result = reconcileFocusTimer(store, t0 + 25 * MS_PER_MINUTE + 1)
    expect(result.completion?.nextMode).toBe('longBreak')
    expect(result.store.session.mode).toBe('longBreak')
    expect(result.store.stats.completedFocusSessions).toBe(4)
    expect(result.store.stats.cycleProgress).toBe(0)

    const recommendation = recommendNextMode('focus', 4, store.preferences)
    expect(recommendation.nextMode).toBe('longBreak')
  })

  test('break completion recommends focus and does not inflate focus stats', () => {
    let store = createEmptyFocusTimerStore()
    store = switchMode(store, 'shortBreak')
    const t0 = 20_000
    store = startTimer(store, t0)
    const result = reconcileFocusTimer(store, t0 + 5 * MS_PER_MINUTE + 1)
    expect(result.completion?.mode).toBe('shortBreak')
    expect(result.completion?.nextMode).toBe('focus')
    expect(result.store.stats.completedFocusSessions).toBe(0)
    expect(result.store.stats.totalFocusMs).toBe(0)
  })

  test('clearPendingNotification removes delivered payload', () => {
    const store = createEmptyFocusTimerStore()
    const withPending = {
      ...store,
      pendingNotification: {
        runId: 'run-1',
        mode: 'focus' as const,
        durationMs: 1000,
        nextMode: 'shortBreak' as const,
        nextHint: 'Take a break.',
      },
    }
    expect(clearPendingNotification(withPending).pendingNotification).toBeNull()
  })
})

test.describe('Focus Timer persistence', () => {
  test('reload during an active session preserves remaining via deadline', () => {
    let store = createEmptyFocusTimerStore()
    const t0 = 100_000
    store = startTimer(store, t0)
    const serialized = JSON.parse(JSON.stringify(store)) as unknown
    const restored = sanitizeFocusTimerStore(serialized)
    expect(restored.session.status).toBe('running')
    expect(restored.session.deadlineMs).toBe(store.session.deadlineMs)

    const later = t0 + 30_000
    expect(deriveRemainingMs(restored.session, later)).toBe(
      25 * MS_PER_MINUTE - 30_000,
    )
  })

  test('expired deadline reconciles once after reload', () => {
    let store = createEmptyFocusTimerStore()
    const t0 = 200_000
    store = startTimer(store, t0)
    const runId = store.session.runId!
    const raw = JSON.parse(JSON.stringify(store)) as unknown
    const restored = sanitizeFocusTimerStore(raw)
    const expiredAt = t0 + 25 * MS_PER_MINUTE + 2_000
    const first = reconcileFocusTimer(restored, expiredAt)
    expect(first.completion?.runId).toBe(runId)
    expect(first.store.stats.completedFocusSessions).toBe(1)

    const reloaded = sanitizeFocusTimerStore(
      JSON.parse(JSON.stringify(first.store)) as unknown,
    )
    const second = reconcileFocusTimer(reloaded, expiredAt + 5_000)
    expect(second.completion).toBeNull()
    expect(second.store.stats.completedFocusSessions).toBe(1)
  })

  test('handles invalid and outdated stored data safely', () => {
    expect(sanitizeFocusTimerStore(null).session.mode).toBe('focus')
    expect(sanitizeFocusTimerStore({ version: 99 }).version).toBe(1)
    expect(
      sanitizeFocusTimerStore({
        version: 1,
        preferences: { focusMinutes: 'x' },
        session: { mode: 'nope', status: 'running' },
        stats: { completedFocusSessions: -4 },
      }).session.status,
    ).toBe('paused')

    const brokenRunning = sanitizeFocusTimerStore({
      version: 1,
      preferences: {},
      session: {
        mode: 'focus',
        status: 'running',
        remainingMs: 1000,
        deadlineMs: null,
        durationMs: 1000,
        runId: null,
      },
      stats: {},
    })
    expect(brokenRunning.session.status).toBe('paused')
  })

  test('idle preference updates refresh remaining duration', () => {
    let store = createEmptyFocusTimerStore()
    const { store: next, error } = updatePreferences(store, {
      focusMinutes: 30,
    })
    expect(error).toBeNull()
    expect(next.preferences.focusMinutes).toBe(30)
    expect(next.session.remainingMs).toBe(30 * MS_PER_MINUTE)
    expect(durationMsForMode('focus', next.preferences)).toBe(30 * MS_PER_MINUTE)
  })
})

test.describe('Focus Timer formatting and notifications', () => {
  test('formats countdown and total focus time', () => {
    expect(formatCountdown(0)).toBe('00:00')
    expect(formatCountdown(61_000)).toBe('01:01')
    expect(formatCountdown(3_600_000)).toBe('1:00:00')
    expect(formatTotalFocusTime(0)).toBe('0m')
    expect(formatTotalFocusTime(42 * MS_PER_MINUTE)).toBe('42m')
    expect(formatTotalFocusTime(75 * MS_PER_MINUTE)).toBe('1h 15m')
  })

  test('builds stable in-app completion notifications', () => {
    const notification = buildCompletionNotification({
      runId: 'abc',
      mode: 'focus',
      durationMs: 25 * MS_PER_MINUTE,
      nextMode: 'shortBreak',
      nextHint: 'Take a 5-minute short break.',
    })
    expect(notification.id).toBe('focus-timer-complete-abc')
    expect(notification.title).toBe('Focus complete')
    expect(notification.message).toContain('short break')
    expect(notification.source).toBe('system')
  })
})

test.describe('Focus Timer widget management', () => {
  test('defaults showFocusTimerWidget and includes focusTimer in order', () => {
    expect(DEFAULT_DESKTOP_PREFERENCES.showFocusTimerWidget).toBe(true)
    expect(DEFAULT_WIDGET_CENTER_ORDER).toContain('focusTimer')
    expect(sanitizeWidgetCenterOrder(['focusTimer', 'weather'])).toEqual([
      'focusTimer',
      'weather',
      'worldClock',
      'calendar',
      'systemMonitor',
    ])

    const prefs: DesktopPreferences = {
      ...DEFAULT_DESKTOP_PREFERENCES,
      showFocusTimerWidget: false,
    }
    expect(prefs.showFocusTimerWidget).toBe(false)
  })
})
