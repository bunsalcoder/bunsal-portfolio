/**
 * Focus Timer persistence.
 * Dedicated `os-focus-timer` key (same localStorage pattern as calendar/weather)
 * so desktop prefs stay UI-only and timer state stays versionable.
 */

import {
  FOCUS_TIMER_STORAGE_KEY,
  FOCUS_TIMER_STORE_VERSION,
} from './constants'
import {
  createEmptyFocusTimerStore,
  createEmptyStats,
  createIdleSession,
  isFocusTimerMode,
  sanitizePreferences,
} from './engine'
import type {
  FocusTimerSession,
  FocusTimerStats,
  FocusTimerStore,
  FocusTimerStoreV1,
} from './types'

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function sanitizeSession(
  value: unknown,
  preferences: FocusTimerStore['preferences'],
): FocusTimerSession {
  if (!value || typeof value !== 'object') {
    return createIdleSession('focus', preferences)
  }
  const raw = value as Record<string, unknown>
  const mode = isFocusTimerMode(raw.mode) ? raw.mode : 'focus'
  const status =
    raw.status === 'running' || raw.status === 'paused' || raw.status === 'idle'
      ? raw.status
      : 'idle'

  const durationMs = isFiniteNumber(raw.durationMs)
    ? Math.max(0, raw.durationMs)
    : createIdleSession(mode, preferences).durationMs

  const remainingMs = isFiniteNumber(raw.remainingMs)
    ? Math.max(0, raw.remainingMs)
    : durationMs

  const deadlineMs =
    status === 'running' && isFiniteNumber(raw.deadlineMs)
      ? raw.deadlineMs
      : null

  const runId = typeof raw.runId === 'string' ? raw.runId : null

  // Running without a deadline or runId is unsafe — fall back to paused/idle.
  if (status === 'running' && (deadlineMs === null || !runId)) {
    return {
      mode,
      status: 'paused',
      remainingMs,
      deadlineMs: null,
      durationMs,
      runId,
    }
  }

  if (status === 'idle') {
    return createIdleSession(mode, preferences)
  }

  return {
    mode,
    status,
    remainingMs,
    deadlineMs,
    durationMs,
    runId,
  }
}

function sanitizeStats(value: unknown): FocusTimerStats {
  if (!value || typeof value !== 'object') return createEmptyStats()
  const raw = value as Record<string, unknown>
  return {
    completedFocusSessions: isFiniteNumber(raw.completedFocusSessions)
      ? Math.max(0, Math.floor(raw.completedFocusSessions))
      : 0,
    totalFocusMs: isFiniteNumber(raw.totalFocusMs)
      ? Math.max(0, raw.totalFocusMs)
      : 0,
    cycleProgress: isFiniteNumber(raw.cycleProgress)
      ? Math.max(0, Math.floor(raw.cycleProgress))
      : 0,
  }
}

export function sanitizeFocusTimerStore(value: unknown): FocusTimerStore {
  if (!value || typeof value !== 'object') {
    return createEmptyFocusTimerStore()
  }

  const raw = value as Record<string, unknown>

  // Unknown future versions: salvage prefs/stats when possible.
  if (raw.version !== undefined && raw.version !== 1) {
    const preferences = sanitizePreferences(raw.preferences)
    return {
      version: FOCUS_TIMER_STORE_VERSION,
      preferences,
      session: createIdleSession('focus', preferences),
      stats: sanitizeStats(raw.stats),
      lastCompletedRunId:
        typeof raw.lastCompletedRunId === 'string'
          ? raw.lastCompletedRunId
          : null,
      pendingNotification: sanitizePendingNotification(raw.pendingNotification),
    }
  }

  const preferences = sanitizePreferences(raw.preferences)
  return {
    version: FOCUS_TIMER_STORE_VERSION,
    preferences,
    session: sanitizeSession(raw.session, preferences),
    stats: sanitizeStats(raw.stats),
    lastCompletedRunId:
      typeof raw.lastCompletedRunId === 'string'
        ? raw.lastCompletedRunId
        : null,
    pendingNotification: sanitizePendingNotification(raw.pendingNotification),
  }
}

function sanitizePendingNotification(
  value: unknown,
): FocusTimerStore['pendingNotification'] {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (!isFocusTimerMode(raw.mode)) return null
  if (!isFocusTimerMode(raw.nextMode)) return null
  if (typeof raw.runId !== 'string') return null
  if (typeof raw.nextHint !== 'string') return null
  if (!isFiniteNumber(raw.durationMs) || raw.durationMs < 0) return null
  return {
    runId: raw.runId,
    mode: raw.mode,
    durationMs: raw.durationMs,
    nextMode: raw.nextMode,
    nextHint: raw.nextHint,
  }
}

export function readFocusTimerStore(): FocusTimerStore {
  try {
    const raw = localStorage.getItem(FOCUS_TIMER_STORAGE_KEY)
    if (!raw) return createEmptyFocusTimerStore()
    return sanitizeFocusTimerStore(JSON.parse(raw) as unknown)
  } catch {
    return createEmptyFocusTimerStore()
  }
}

export function writeFocusTimerStore(store: FocusTimerStore) {
  const sanitized = sanitizeFocusTimerStore(store)
  const payload: FocusTimerStoreV1 = {
    version: FOCUS_TIMER_STORE_VERSION,
    preferences: sanitized.preferences,
    session: sanitized.session,
    stats: sanitized.stats,
    lastCompletedRunId: sanitized.lastCompletedRunId,
    pendingNotification: sanitized.pendingNotification,
  }
  localStorage.setItem(FOCUS_TIMER_STORAGE_KEY, JSON.stringify(payload))
}
