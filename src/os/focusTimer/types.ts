/**
 * Focus Timer types — Pomodoro-style productivity sessions.
 * Preferences + live session state persist in a dedicated versioned store.
 */

export type FocusTimerMode = 'focus' | 'shortBreak' | 'longBreak'

export type FocusTimerStatus = 'idle' | 'running' | 'paused'

export type FocusTimerPreferences = {
  /** Focus session length in whole minutes. */
  focusMinutes: number
  /** Short break length in whole minutes. */
  shortBreakMinutes: number
  /** Long break length in whole minutes. */
  longBreakMinutes: number
  /** Completed focus sessions before a long break is recommended. */
  sessionsBeforeLongBreak: number
  /**
   * Explicit opt-in for browser Notification API alerts.
   * Never auto-enabled; only after the visitor grants permission.
   */
  browserNotificationsEnabled: boolean
}

export type FocusTimerSession = {
  mode: FocusTimerMode
  status: FocusTimerStatus
  /** Remaining milliseconds when idle or paused. */
  remainingMs: number
  /**
   * Absolute epoch deadline while running.
   * Remaining time is derived as max(0, deadlineMs - nowMs).
   */
  deadlineMs: number | null
  /** Full duration of the active (or last configured) session for progress. */
  durationMs: number
  /**
   * Stable id for the current run. Used to process expiration exactly once
   * across reloads and remounts.
   */
  runId: string | null
}

export type FocusTimerStats = {
  /** Lifetime completed focus sessions (this device). */
  completedFocusSessions: number
  /** Lifetime completed focus time in milliseconds. */
  totalFocusMs: number
  /**
   * Focus sessions completed in the current Pomodoro cycle
   * (0 … sessionsBeforeLongBreak). Resets after a long-break recommendation.
   */
  cycleProgress: number
}

/** Versioned localStorage payload for Focus Timer. */
export type FocusTimerStoreV1 = {
  version: 1
  preferences: FocusTimerPreferences
  session: FocusTimerSession
  stats: FocusTimerStats
  /** Last runId whose completion was already applied (dedupe). */
  lastCompletedRunId: string | null
  /**
   * Completion waiting for an in-app (and optional browser) notification.
   * Cleared after the UI emits it once.
   */
  pendingNotification: FocusTimerCompletion | null
}

export type FocusTimerStore = FocusTimerStoreV1

export type FocusTimerCompletion = {
  runId: string
  mode: FocusTimerMode
  durationMs: number
  /** Recommended next mode after this completion. */
  nextMode: FocusTimerMode
  /** Human-readable next-step hint. */
  nextHint: string
}

export type FocusTimerValidationError =
  | 'focus_out_of_range'
  | 'short_break_out_of_range'
  | 'long_break_out_of_range'
  | 'sessions_out_of_range'

export type FocusTimerPreferencesInput = Partial<FocusTimerPreferences>

export type FocusTimerDurationLimits = {
  focusMinutes: { min: number; max: number }
  shortBreakMinutes: { min: number; max: number }
  longBreakMinutes: { min: number; max: number }
  sessionsBeforeLongBreak: { min: number; max: number }
}
