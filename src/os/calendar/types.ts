/**
 * Calendar widget types.
 * Personal events are local-only; dates are civil YYYY-MM-DD (visitor local).
 */

/** Civil calendar date key in the visitor's local timezone (YYYY-MM-DD). */
export type CalendarDateKey = string

/** Optional wall-clock time on a date (HH:mm, 24-hour). */
export type CalendarTimeKey = string

export type CalendarEvent = {
  /** Stable unique id. */
  id: string
  title: string
  /** Local civil date (YYYY-MM-DD) — never a UTC-shifted ISO instant. */
  date: CalendarDateKey
  /** Optional start time (HH:mm). */
  startTime?: CalendarTimeKey
  /** Optional end time (HH:mm). */
  endTime?: CalendarTimeKey
  description?: string
}

export type CalendarEventDraft = {
  title: string
  date: CalendarDateKey
  startTime?: CalendarTimeKey
  endTime?: CalendarTimeKey
  description?: string
}

export type CalendarEventInput = CalendarEventDraft & {
  id?: string
}

export type CalendarMonth = {
  year: number
  /** 0-based month index (0 = January). */
  month: number
}

export type CalendarCell = {
  dateKey: CalendarDateKey
  day: number
  year: number
  month: number
  /** True when the cell belongs to the displayed month. */
  inMonth: boolean
  isToday: boolean
}

export type CalendarValidationError =
  | 'title_required'
  | 'date_invalid'
  | 'start_time_invalid'
  | 'end_time_invalid'
  | 'end_before_start'
  | 'id_duplicate'

export type CalendarValidationResult =
  | { ok: true; event: CalendarEvent }
  | { ok: false; error: CalendarValidationError }

/** Versioned localStorage payload for personal calendar events. */
export type CalendarStoreV1 = {
  version: 1
  events: CalendarEvent[]
  /**
   * Explicit opt-in for in-session browser notifications.
   * Never auto-enabled; only after the visitor grants permission.
   */
  remindersEnabled: boolean
}

export type CalendarStore = CalendarStoreV1
