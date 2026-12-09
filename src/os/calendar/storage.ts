/**
 * Calendar event persistence.
 * Dedicated `os-calendar` key (same localStorage pattern as weather) so
 * desktop prefs stay UI-only and personal events stay versionable.
 */

import { sanitizeCalendarEvents } from './events'
import type { CalendarEvent, CalendarStore, CalendarStoreV1 } from './types'

export const CALENDAR_STORAGE_KEY = 'os-calendar'
export const CALENDAR_STORE_VERSION = 1 as const

const EMPTY_STORE: CalendarStoreV1 = {
  version: CALENDAR_STORE_VERSION,
  events: [],
  remindersEnabled: false,
}

function isCalendarStoreV1(value: unknown): value is CalendarStoreV1 {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    item.version === 1 &&
    Array.isArray(item.events) &&
    typeof item.remindersEnabled === 'boolean'
  )
}

export function createEmptyCalendarStore(): CalendarStore {
  return {
    version: CALENDAR_STORE_VERSION,
    events: [],
    remindersEnabled: false,
  }
}

export function sanitizeCalendarStore(value: unknown): CalendarStore {
  if (!value || typeof value !== 'object') {
    return createEmptyCalendarStore()
  }

  const raw = value as Record<string, unknown>

  // Future versions can migrate here; unknown versions fall back safely.
  if (raw.version !== undefined && raw.version !== 1) {
    if (Array.isArray(raw.events)) {
      return {
        version: CALENDAR_STORE_VERSION,
        events: sanitizeCalendarEvents(raw.events),
        remindersEnabled: false,
      }
    }
    return createEmptyCalendarStore()
  }

  if (isCalendarStoreV1(value)) {
    return {
      version: CALENDAR_STORE_VERSION,
      events: sanitizeCalendarEvents(value.events),
      remindersEnabled: value.remindersEnabled === true,
    }
  }

  // Legacy / partial payloads: accept a bare events array if present.
  if (Array.isArray(raw.events)) {
    return {
      version: CALENDAR_STORE_VERSION,
      events: sanitizeCalendarEvents(raw.events),
      remindersEnabled: raw.remindersEnabled === true,
    }
  }

  return createEmptyCalendarStore()
}

export function readCalendarStore(): CalendarStore {
  try {
    const raw = localStorage.getItem(CALENDAR_STORAGE_KEY)
    if (!raw) return createEmptyCalendarStore()
    return sanitizeCalendarStore(JSON.parse(raw) as unknown)
  } catch {
    return createEmptyCalendarStore()
  }
}

export function writeCalendarStore(store: CalendarStore) {
  const payload: CalendarStoreV1 = {
    version: CALENDAR_STORE_VERSION,
    events: sanitizeCalendarEvents(store.events),
    remindersEnabled: store.remindersEnabled === true,
  }
  localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(payload))
}

export function writeCalendarEvents(events: CalendarEvent[]) {
  const current = readCalendarStore()
  writeCalendarStore({
    ...current,
    events: sanitizeCalendarEvents(events),
  })
}

export function writeCalendarRemindersEnabled(enabled: boolean) {
  const current = readCalendarStore()
  writeCalendarStore({
    ...current,
    remindersEnabled: enabled,
  })
}

export { EMPTY_STORE }
