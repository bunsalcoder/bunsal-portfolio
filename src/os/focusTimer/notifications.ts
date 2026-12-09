/**
 * Focus Timer completion notifications.
 * In-app NC messages are primary; browser Notification API is optional
 * after explicit permission (never requested automatically).
 */

import type { NotificationInput } from '../notifications'
import { modeLabel } from './engine'
import type { FocusTimerCompletion, FocusTimerMode } from './types'

/** Page-session dedupe so Strict Mode remounts / reloads don't re-toast. */
export const FOCUS_TIMER_NOTIFIED_SESSION_KEY = 'os-focus-timer-notified'

export type BrowserNotificationPermission =
  | 'unsupported'
  | 'default'
  | 'denied'
  | 'granted'

export function wasCompletionNotified(runId: string): boolean {
  try {
    const raw = sessionStorage.getItem(FOCUS_TIMER_NOTIFIED_SESSION_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) && parsed.includes(runId)
  } catch {
    return false
  }
}

export function markCompletionNotified(runId: string) {
  try {
    const raw = sessionStorage.getItem(FOCUS_TIMER_NOTIFIED_SESSION_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    const list = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : []
    if (list.includes(runId)) return
    list.push(runId)
    // Keep the list bounded.
    const trimmed = list.slice(-40)
    sessionStorage.setItem(
      FOCUS_TIMER_NOTIFIED_SESSION_KEY,
      JSON.stringify(trimmed),
    )
  } catch {
    // Ignore quota / private-mode failures.
  }
}

export function getBrowserNotificationPermission(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported'
  }
  const permission = Notification.permission
  if (permission === 'granted') return 'granted'
  if (permission === 'denied') return 'denied'
  return 'default'
}

/** Must be called from a user gesture. */
export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported'
  }
  if (Notification.permission === 'granted') return 'granted'
  if (Notification.permission === 'denied') return 'denied'
  try {
    const result = await Notification.requestPermission()
    if (result === 'granted') return 'granted'
    if (result === 'denied') return 'denied'
    return 'default'
  } catch {
    return 'unsupported'
  }
}

export function buildCompletionNotification(
  completion: FocusTimerCompletion,
): NotificationInput {
  const label = modeLabel(completion.mode)
  return {
    id: `focus-timer-complete-${completion.runId}`,
    source: 'system',
    title: `${label} complete`,
    message: `${label} session finished. ${completion.nextHint}`,
  }
}

export function showBrowserCompletionNotification(
  completion: FocusTimerCompletion,
): boolean {
  if (getBrowserNotificationPermission() !== 'granted') return false
  try {
    const label = modeLabel(completion.mode)
    const notification = new Notification(`${label} complete`, {
      body: completion.nextHint,
      tag: `bunsal-focus-timer-${completion.runId}`,
      silent: false,
    })
    window.setTimeout(() => notification.close(), 12_000)
    return true
  } catch {
    return false
  }
}

export function modeAccentClass(mode: FocusTimerMode): string {
  switch (mode) {
    case 'focus':
      return 'focus-timer-mode--focus'
    case 'shortBreak':
      return 'focus-timer-mode--short'
    case 'longBreak':
      return 'focus-timer-mode--long'
    default: {
      const _exhaustive: never = mode
      return _exhaustive
    }
  }
}
