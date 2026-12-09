/**
 * Lightweight in-session calendar reminders via the browser Notification API.
 *
 * Limitations (by design):
 * - Only while this tab is open and visible enough for timers to run.
 * - Never requests permission automatically — only after an explicit click.
 * - No service worker / background / closed-tab delivery.
 */

import { isValidDateKey, isValidTimeKey, todayKey } from './date'
import type { CalendarEvent } from './types'

export type NotificationPermissionState =
  | 'unsupported'
  | 'default'
  | 'denied'
  | 'granted'

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported'
  }
  const permission = Notification.permission
  if (permission === 'granted') return 'granted'
  if (permission === 'denied') return 'denied'
  return 'default'
}

/** Must be called from a user gesture. */
export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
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

function eventStartMs(event: CalendarEvent, now: Date): number | null {
  if (!event.startTime || !isValidTimeKey(event.startTime)) return null
  if (!isValidDateKey(event.date)) return null
  const [year, month, day] = event.date.split('-').map(Number)
  const [hours, minutes] = event.startTime.split(':').map(Number)
  const start = new Date(year, month - 1, day, hours, minutes, 0, 0)
  if (!Number.isFinite(start.getTime())) return null
  // Ignore clearly stale events from previous days relative to `now`.
  if (event.date < todayKey(now)) return null
  return start.getTime()
}

/**
 * Events whose start time falls within [now, now + leadMs].
 * Used for in-session reminder checks only.
 */
export function eventsDueSoon(
  events: readonly CalendarEvent[],
  now: Date,
  leadMs = 60_000,
): CalendarEvent[] {
  const nowMs = now.getTime()
  const until = nowMs + leadMs
  return events.filter((event) => {
    const start = eventStartMs(event, now)
    if (start === null) return false
    return start >= nowMs && start <= until
  })
}

export function showEventReminder(event: CalendarEvent): boolean {
  if (getNotificationPermission() !== 'granted') return false
  try {
    const timeLabel = event.startTime ? ` at ${event.startTime}` : ''
    const notification = new Notification(event.title, {
      body: `${event.date}${timeLabel}${
        event.description ? ` — ${event.description}` : ''
      }`,
      tag: `bunsal-calendar-${event.id}`,
      silent: false,
    })
    // Auto-close after a short window so reminders stay lightweight.
    window.setTimeout(() => notification.close(), 12_000)
    return true
  } catch {
    return false
  }
}
