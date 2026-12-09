/**
 * Personal calendar event validation + CRUD helpers.
 * No fabricated seed events — the store starts empty.
 */

import {
  compareTimeKeys,
  isValidDateKey,
  isValidTimeKey,
} from './date'
import type {
  CalendarEvent,
  CalendarEventDraft,
  CalendarEventInput,
  CalendarValidationResult,
} from './types'

function createEventId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `cal-${crypto.randomUUID()}`
  }
  return `cal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

function normalizeOptionalTime(value: string | undefined): string | undefined {
  if (value === undefined) return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

export function validateCalendarEvent(
  input: CalendarEventInput,
  existing: readonly CalendarEvent[],
): CalendarValidationResult {
  const title = input.title.trim()
  if (!title) {
    return { ok: false, error: 'title_required' }
  }

  const date = input.date.trim()
  if (!isValidDateKey(date)) {
    return { ok: false, error: 'date_invalid' }
  }

  const startTime = normalizeOptionalTime(input.startTime)
  if (startTime !== undefined && !isValidTimeKey(startTime)) {
    return { ok: false, error: 'start_time_invalid' }
  }

  const endTime = normalizeOptionalTime(input.endTime)
  if (endTime !== undefined && !isValidTimeKey(endTime)) {
    return { ok: false, error: 'end_time_invalid' }
  }

  if (startTime && endTime && compareTimeKeys(endTime, startTime) < 0) {
    return { ok: false, error: 'end_before_start' }
  }

  const id = input.id?.trim() || createEventId()
  if (existing.some((event) => event.id === id)) {
    return { ok: false, error: 'id_duplicate' }
  }

  const description = normalizeOptionalText(input.description)

  const event: CalendarEvent = {
    id,
    title,
    date,
    ...(startTime ? { startTime } : {}),
    ...(endTime ? { endTime } : {}),
    ...(description ? { description } : {}),
  }

  return { ok: true, event }
}

export function createCalendarEvent(
  events: readonly CalendarEvent[],
  draft: CalendarEventDraft,
): CalendarValidationResult {
  return validateCalendarEvent(draft, events)
}

export function updateCalendarEvent(
  events: readonly CalendarEvent[],
  id: string,
  draft: CalendarEventDraft,
): CalendarValidationResult {
  return validateCalendarEvent(
    { ...draft, id },
    events.filter((event) => event.id !== id),
  )
}

export function upsertCalendarEvent(
  events: readonly CalendarEvent[],
  input: CalendarEventInput,
):
  | { ok: true; events: CalendarEvent[]; event: CalendarEvent }
  | { ok: false; error: Exclude<CalendarValidationResult, { ok: true }>['error'] } {
  if (input.id) {
    const without = events.filter((event) => event.id !== input.id)
    const result = validateCalendarEvent({ ...input, id: input.id }, without)
    if (!result.ok) return result
    return {
      ok: true,
      events: [...without, result.event].sort(compareEvents),
      event: result.event,
    }
  }

  const result = validateCalendarEvent(input, events)
  if (!result.ok) return result
  return {
    ok: true,
    events: [...events, result.event].sort(compareEvents),
    event: result.event,
  }
}

export function deleteCalendarEvent(
  events: readonly CalendarEvent[],
  id: string,
): CalendarEvent[] {
  return events.filter((event) => event.id !== id)
}

export function eventsForDate(
  events: readonly CalendarEvent[],
  dateKey: string,
): CalendarEvent[] {
  return events
    .filter((event) => event.date === dateKey)
    .sort(compareEvents)
}

export function datesWithEvents(
  events: readonly CalendarEvent[],
): ReadonlySet<string> {
  return new Set(events.map((event) => event.date))
}

export function compareEvents(a: CalendarEvent, b: CalendarEvent): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  const aStart = a.startTime ?? '99:99'
  const bStart = b.startTime ?? '99:99'
  if (aStart !== bStart) return aStart < bStart ? -1 : 1
  return a.title.localeCompare(b.title)
}

export function sanitizeCalendarEvents(value: unknown): CalendarEvent[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const result: CalendarEvent[] = []

  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || !raw.id.trim()) continue
    if (seen.has(raw.id)) continue

    const draft: CalendarEventInput = {
      id: raw.id.trim(),
      title: typeof raw.title === 'string' ? raw.title : '',
      date: typeof raw.date === 'string' ? raw.date : '',
      startTime: typeof raw.startTime === 'string' ? raw.startTime : undefined,
      endTime: typeof raw.endTime === 'string' ? raw.endTime : undefined,
      description:
        typeof raw.description === 'string' ? raw.description : undefined,
    }

    const validated = validateCalendarEvent(draft, result)
    if (!validated.ok) continue
    seen.add(validated.event.id)
    result.push(validated.event)
  }

  return result.sort(compareEvents)
}

export function validationErrorMessage(
  error: Exclude<CalendarValidationResult, { ok: true }>['error'],
): string {
  switch (error) {
    case 'title_required':
      return 'Title is required.'
    case 'date_invalid':
      return 'Choose a valid date.'
    case 'start_time_invalid':
      return 'Start time must be HH:mm.'
    case 'end_time_invalid':
      return 'End time must be HH:mm.'
    case 'end_before_start':
      return 'End time must be at or after start time.'
    case 'id_duplicate':
      return 'That event already exists.'
    default: {
      const _exhaustive: never = error
      return _exhaustive
    }
  }
}
