/**
 * Pure Focus Timer engine — deadline-based timing, no wall-clock drift from
 * interval tick subtraction. All mutations return new store snapshots.
 */

import {
  DEFAULT_FOCUS_TIMER_PREFERENCES,
  FOCUS_TIMER_DURATION_LIMITS,
  FOCUS_TIMER_MODE_LABELS,
  MS_PER_MINUTE,
} from './constants'
import type {
  FocusTimerCompletion,
  FocusTimerMode,
  FocusTimerPreferences,
  FocusTimerPreferencesInput,
  FocusTimerSession,
  FocusTimerStats,
  FocusTimerStore,
  FocusTimerValidationError,
} from './types'

function clampInt(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, Math.round(value)))
}

export function isFocusTimerMode(value: unknown): value is FocusTimerMode {
  return value === 'focus' || value === 'shortBreak' || value === 'longBreak'
}

export function durationMsForMode(
  mode: FocusTimerMode,
  preferences: FocusTimerPreferences,
): number {
  switch (mode) {
    case 'focus':
      return preferences.focusMinutes * MS_PER_MINUTE
    case 'shortBreak':
      return preferences.shortBreakMinutes * MS_PER_MINUTE
    case 'longBreak':
      return preferences.longBreakMinutes * MS_PER_MINUTE
    default: {
      const _exhaustive: never = mode
      return _exhaustive
    }
  }
}

export function sanitizePreferences(
  input: unknown,
): FocusTimerPreferences {
  const raw =
    input && typeof input === 'object'
      ? (input as Partial<FocusTimerPreferences>)
      : {}
  const limits = FOCUS_TIMER_DURATION_LIMITS
  return {
    focusMinutes: clampInt(
      typeof raw.focusMinutes === 'number'
        ? raw.focusMinutes
        : DEFAULT_FOCUS_TIMER_PREFERENCES.focusMinutes,
      limits.focusMinutes.min,
      limits.focusMinutes.max,
    ),
    shortBreakMinutes: clampInt(
      typeof raw.shortBreakMinutes === 'number'
        ? raw.shortBreakMinutes
        : DEFAULT_FOCUS_TIMER_PREFERENCES.shortBreakMinutes,
      limits.shortBreakMinutes.min,
      limits.shortBreakMinutes.max,
    ),
    longBreakMinutes: clampInt(
      typeof raw.longBreakMinutes === 'number'
        ? raw.longBreakMinutes
        : DEFAULT_FOCUS_TIMER_PREFERENCES.longBreakMinutes,
      limits.longBreakMinutes.min,
      limits.longBreakMinutes.max,
    ),
    sessionsBeforeLongBreak: clampInt(
      typeof raw.sessionsBeforeLongBreak === 'number'
        ? raw.sessionsBeforeLongBreak
        : DEFAULT_FOCUS_TIMER_PREFERENCES.sessionsBeforeLongBreak,
      limits.sessionsBeforeLongBreak.min,
      limits.sessionsBeforeLongBreak.max,
    ),
    browserNotificationsEnabled: raw.browserNotificationsEnabled === true,
  }
}

export function validatePreferencesInput(
  input: FocusTimerPreferencesInput,
): FocusTimerValidationError | null {
  const limits = FOCUS_TIMER_DURATION_LIMITS
  if (input.focusMinutes !== undefined) {
    if (
      !Number.isFinite(input.focusMinutes) ||
      input.focusMinutes < limits.focusMinutes.min ||
      input.focusMinutes > limits.focusMinutes.max
    ) {
      return 'focus_out_of_range'
    }
  }
  if (input.shortBreakMinutes !== undefined) {
    if (
      !Number.isFinite(input.shortBreakMinutes) ||
      input.shortBreakMinutes < limits.shortBreakMinutes.min ||
      input.shortBreakMinutes > limits.shortBreakMinutes.max
    ) {
      return 'short_break_out_of_range'
    }
  }
  if (input.longBreakMinutes !== undefined) {
    if (
      !Number.isFinite(input.longBreakMinutes) ||
      input.longBreakMinutes < limits.longBreakMinutes.min ||
      input.longBreakMinutes > limits.longBreakMinutes.max
    ) {
      return 'long_break_out_of_range'
    }
  }
  if (input.sessionsBeforeLongBreak !== undefined) {
    if (
      !Number.isFinite(input.sessionsBeforeLongBreak) ||
      input.sessionsBeforeLongBreak < limits.sessionsBeforeLongBreak.min ||
      input.sessionsBeforeLongBreak > limits.sessionsBeforeLongBreak.max
    ) {
      return 'sessions_out_of_range'
    }
  }
  return null
}

export function createIdleSession(
  mode: FocusTimerMode,
  preferences: FocusTimerPreferences,
): FocusTimerSession {
  const durationMs = durationMsForMode(mode, preferences)
  return {
    mode,
    status: 'idle',
    remainingMs: durationMs,
    deadlineMs: null,
    durationMs,
    runId: null,
  }
}

export function createEmptyStats(): FocusTimerStats {
  return {
    completedFocusSessions: 0,
    totalFocusMs: 0,
    cycleProgress: 0,
  }
}

export function createEmptyFocusTimerStore(): FocusTimerStore {
  const preferences = { ...DEFAULT_FOCUS_TIMER_PREFERENCES }
  return {
    version: 1,
    preferences,
    session: createIdleSession('focus', preferences),
    stats: createEmptyStats(),
    lastCompletedRunId: null,
    pendingNotification: null,
  }
}

export function deriveRemainingMs(
  session: FocusTimerSession,
  nowMs: number,
): number {
  if (session.status === 'running' && session.deadlineMs !== null) {
    return Math.max(0, session.deadlineMs - nowMs)
  }
  return Math.max(0, session.remainingMs)
}

export function progressRatio(
  session: FocusTimerSession,
  nowMs: number,
): number {
  if (session.durationMs <= 0) return 0
  const remaining = deriveRemainingMs(session, nowMs)
  const elapsed = session.durationMs - remaining
  return Math.min(1, Math.max(0, elapsed / session.durationMs))
}

function createRunId(nowMs: number): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `focus-${nowMs}-${Math.random().toString(36).slice(2, 10)}`
}

export function startTimer(
  store: FocusTimerStore,
  nowMs: number,
): FocusTimerStore {
  const remaining =
    store.session.status === 'idle'
      ? durationMsForMode(store.session.mode, store.preferences)
      : Math.max(0, store.session.remainingMs)

  if (remaining <= 0) {
    return resetTimer(store)
  }

  const durationMs =
    store.session.status === 'idle'
      ? remaining
      : store.session.durationMs

  return {
    ...store,
    session: {
      mode: store.session.mode,
      status: 'running',
      remainingMs: remaining,
      deadlineMs: nowMs + remaining,
      durationMs,
      runId: store.session.runId ?? createRunId(nowMs),
    },
  }
}

export function pauseTimer(
  store: FocusTimerStore,
  nowMs: number,
): FocusTimerStore {
  if (store.session.status !== 'running') return store
  const remaining = deriveRemainingMs(store.session, nowMs)
  return {
    ...store,
    session: {
      ...store.session,
      status: 'paused',
      remainingMs: remaining,
      deadlineMs: null,
    },
  }
}

export function resumeTimer(
  store: FocusTimerStore,
  nowMs: number,
): FocusTimerStore {
  if (store.session.status !== 'paused') return store
  return startTimer(store, nowMs)
}

export function resetTimer(store: FocusTimerStore): FocusTimerStore {
  return {
    ...store,
    session: createIdleSession(store.session.mode, store.preferences),
  }
}

/**
 * Switch modes without counting an incomplete session as completed.
 * Always returns to idle with the new mode's configured duration.
 */
export function switchMode(
  store: FocusTimerStore,
  mode: FocusTimerMode,
): FocusTimerStore {
  if (store.session.mode === mode && store.session.status === 'idle') {
    return {
      ...store,
      session: createIdleSession(mode, store.preferences),
    }
  }
  return {
    ...store,
    session: createIdleSession(mode, store.preferences),
  }
}

export function updatePreferences(
  store: FocusTimerStore,
  patch: FocusTimerPreferencesInput,
): { store: FocusTimerStore; error: FocusTimerValidationError | null } {
  const error = validatePreferencesInput(patch)
  if (error) return { store, error }

  const preferences = sanitizePreferences({
    ...store.preferences,
    ...patch,
  })

  // If idle, refresh remaining/duration to match new prefs for current mode.
  // Running/paused sessions keep their active duration until reset/switch.
  if (store.session.status === 'idle') {
    return {
      store: {
        ...store,
        preferences,
        session: createIdleSession(store.session.mode, preferences),
      },
      error: null,
    }
  }

  return {
    store: {
      ...store,
      preferences,
    },
    error: null,
  }
}

/**
 * @param focusSessionsInCycle - focus completions counted in the current cycle
 *   *after* applying this completion (when completedMode is focus).
 */
export function recommendNextMode(
  completedMode: FocusTimerMode,
  focusSessionsInCycle: number,
  preferences: FocusTimerPreferences,
): { nextMode: FocusTimerMode; nextHint: string } {
  if (completedMode === 'focus') {
    const shouldLongBreak =
      focusSessionsInCycle >= preferences.sessionsBeforeLongBreak
    if (shouldLongBreak) {
      return {
        nextMode: 'longBreak',
        nextHint: `Take a ${preferences.longBreakMinutes}-minute long break.`,
      }
    }
    return {
      nextMode: 'shortBreak',
      nextHint: `Take a ${preferences.shortBreakMinutes}-minute short break.`,
    }
  }

  return {
    nextMode: 'focus',
    nextHint: `Start a ${preferences.focusMinutes}-minute focus session.`,
  }
}

function applyCompletion(
  store: FocusTimerStore,
  completionMode: FocusTimerMode,
  durationMs: number,
  runId: string,
): { store: FocusTimerStore; completion: FocusTimerCompletion } {
  let stats = { ...store.stats }
  let focusSessionsInCycle = stats.cycleProgress

  if (completionMode === 'focus') {
    const nextCycle = stats.cycleProgress + 1
    const reachedLong =
      nextCycle >= store.preferences.sessionsBeforeLongBreak
    focusSessionsInCycle = nextCycle
    stats = {
      completedFocusSessions: stats.completedFocusSessions + 1,
      totalFocusMs: stats.totalFocusMs + durationMs,
      // Reset cycle after recommending a long break.
      cycleProgress: reachedLong ? 0 : nextCycle,
    }
  }

  const { nextMode, nextHint } = recommendNextMode(
    completionMode,
    focusSessionsInCycle,
    store.preferences,
  )

  const completion: FocusTimerCompletion = {
    runId,
    mode: completionMode,
    durationMs,
    nextMode,
    nextHint,
  }

  const nextStore: FocusTimerStore = {
    ...store,
    stats,
    lastCompletedRunId: runId,
    pendingNotification: completion,
    session: createIdleSession(nextMode, store.preferences),
  }

  return {
    store: nextStore,
    completion,
  }
}

/** Clear a delivered pending notification (exactly-once UI emit). */
export function clearPendingNotification(
  store: FocusTimerStore,
): FocusTimerStore {
  if (!store.pendingNotification) return store
  return {
    ...store,
    pendingNotification: null,
  }
}

/**
 * Reconcile store against wall clock. Processes a single expiration when the
 * running deadline has passed and this runId has not been completed yet.
 */
export function reconcileFocusTimer(
  store: FocusTimerStore,
  nowMs: number,
): { store: FocusTimerStore; completion: FocusTimerCompletion | null } {
  const session = store.session

  if (session.status !== 'running' || session.deadlineMs === null) {
    return { store, completion: null }
  }

  if (nowMs < session.deadlineMs) {
    return { store, completion: null }
  }

  const runId = session.runId
  if (!runId || store.lastCompletedRunId === runId) {
    // Already processed (e.g. remount after persist) — snap to idle.
    return {
      store: {
        ...store,
        session: createIdleSession(session.mode, store.preferences),
      },
      completion: null,
    }
  }

  return applyCompletion(store, session.mode, session.durationMs, runId)
}

export function modeLabel(mode: FocusTimerMode): string {
  return FOCUS_TIMER_MODE_LABELS[mode]
}

/** Compact MM:SS (or H:MM:SS when ≥ 1 hour). */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  if (hours > 0) {
    return `${hours}:${mm}:${ss}`
  }
  return `${mm}:${ss}`
}

/** Human-readable focus time totals (e.g. "1h 15m", "42m"). */
export function formatTotalFocusTime(totalFocusMs: number): string {
  const totalMinutes = Math.floor(Math.max(0, totalFocusMs) / MS_PER_MINUTE)
  if (totalMinutes < 60) {
    return `${totalMinutes}m`
  }
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}m`
}
