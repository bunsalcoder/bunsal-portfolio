import { expect, test } from '@playwright/test'
import {
  buildMonthGrid,
  compareDateKeys,
  dateToLocalKey,
  daysInMonth,
  isLeapYear,
  isValidDateKey,
  isValidTimeKey,
  localDateFromKey,
  parseDateKey,
  shiftMonth,
  toDateKey,
  todayKey,
} from '../../src/os/calendar/date'
import {
  createCalendarEvent,
  deleteCalendarEvent,
  eventsForDate,
  sanitizeCalendarEvents,
  updateCalendarEvent,
  upsertCalendarEvent,
  validateCalendarEvent,
} from '../../src/os/calendar/events'
import {
  createEmptyCalendarStore,
  sanitizeCalendarStore,
} from '../../src/os/calendar/storage'
import type { CalendarEvent } from '../../src/os/calendar/types'

test.describe('Calendar date math', () => {
  test('computes month lengths including leap years', () => {
    expect(daysInMonth(2024, 1)).toBe(29) // Feb leap
    expect(daysInMonth(2023, 1)).toBe(28) // Feb common
    expect(daysInMonth(2024, 0)).toBe(31)
    expect(daysInMonth(2024, 3)).toBe(30)
    expect(daysInMonth(2024, 11)).toBe(31)
    expect(isLeapYear(2000)).toBe(true)
    expect(isLeapYear(1900)).toBe(false)
    expect(isLeapYear(2024)).toBe(true)
    expect(isLeapYear(2025)).toBe(false)
  })

  test('positions weekdays with Sunday-first grid and adjacent-month padding', () => {
    // 2024-03-01 was a Friday → 5 leading days (Sun–Thu)
    const grid = buildMonthGrid(2024, 2, '2024-03-15')
    expect(grid).toHaveLength(42)
    expect(grid[0]?.dateKey).toBe('2024-02-25')
    expect(grid[5]?.dateKey).toBe('2024-03-01')
    expect(grid[5]?.inMonth).toBe(true)
    expect(grid[0]?.inMonth).toBe(false)

    const firstOfMonth = grid.find((cell) => cell.dateKey === '2024-03-01')
    expect(firstOfMonth).toBeTruthy()
    // Index 5 = Friday column when week starts Sunday
    expect(grid.indexOf(firstOfMonth!)).toBe(5)
  })

  test('navigates months across year boundaries', () => {
    expect(shiftMonth(2024, 11, 1)).toEqual({ year: 2025, month: 0 })
    expect(shiftMonth(2025, 0, -1)).toEqual({ year: 2024, month: 11 })
    expect(shiftMonth(2024, 5, 12)).toEqual({ year: 2025, month: 5 })
    expect(shiftMonth(2024, 0, -1)).toEqual({ year: 2023, month: 11 })
  })

  test('validates civil date keys and rejects impossible days', () => {
    expect(isValidDateKey('2024-02-29')).toBe(true)
    expect(isValidDateKey('2023-02-29')).toBe(false)
    expect(isValidDateKey('2024-13-01')).toBe(false)
    expect(isValidDateKey('2024-04-31')).toBe(false)
    expect(parseDateKey('2024-01-15')).toEqual({
      year: 2024,
      month: 0,
      day: 15,
    })
    expect(isValidTimeKey('09:30')).toBe(true)
    expect(isValidTimeKey('24:00')).toBe(false)
    expect(isValidTimeKey('9:30')).toBe(false)
  })

  test('keeps local date keys stable (no UTC day shift)', () => {
    const local = new Date(2024, 5, 15, 23, 30, 0, 0)
    expect(dateToLocalKey(local)).toBe('2024-06-15')
    expect(toDateKey(2024, 5, 15)).toBe('2024-06-15')

    const noon = localDateFromKey('2024-06-15')
    expect(noon).not.toBeNull()
    expect(noon!.getFullYear()).toBe(2024)
    expect(noon!.getMonth()).toBe(5)
    expect(noon!.getDate()).toBe(15)

    // Comparing keys is lexicographic and calendar-safe for YYYY-MM-DD
    expect(compareDateKeys('2024-12-31', '2025-01-01')).toBe(-1)
    expect(todayKey(local)).toBe('2024-06-15')
  })

  test('marks today on the month grid', () => {
    const grid = buildMonthGrid(2024, 0, '2024-01-09')
    const today = grid.find((cell) => cell.dateKey === '2024-01-09')
    expect(today?.isToday).toBe(true)
    expect(grid.filter((cell) => cell.isToday)).toHaveLength(1)
  })
})

test.describe('Calendar event CRUD + validation', () => {
  test('creates, edits, and deletes events without fabricating seeds', () => {
    expect(createEmptyCalendarStore().events).toEqual([])

    const created = createCalendarEvent([], {
      title: 'Ship calendar',
      date: '2024-06-08',
      startTime: '10:00',
      endTime: '11:00',
      description: 'BUN-039',
    })
    expect(created.ok).toBe(true)
    if (!created.ok) return

    let events: CalendarEvent[] = [created.event]
    expect(eventsForDate(events, '2024-06-08')).toHaveLength(1)

    const edited = updateCalendarEvent(events, created.event.id, {
      title: 'Ship calendar widget',
      date: '2024-06-09',
      startTime: '14:00',
      endTime: '15:30',
    })
    expect(edited.ok).toBe(true)
    if (!edited.ok) return
    events = events.map((event) =>
      event.id === created.event.id ? edited.event : event,
    )
    expect(eventsForDate(events, '2024-06-08')).toHaveLength(0)
    expect(eventsForDate(events, '2024-06-09')[0]?.title).toBe(
      'Ship calendar widget',
    )

    events = deleteCalendarEvent(events, created.event.id)
    expect(events).toHaveLength(0)
  })

  test('rejects invalid event payloads', () => {
    expect(
      createCalendarEvent([], { title: '  ', date: '2024-01-01' }).ok,
    ).toBe(false)
    expect(
      createCalendarEvent([], { title: 'Meet', date: '2024-02-30' }).ok,
    ).toBe(false)
    expect(
      createCalendarEvent([], {
        title: 'Meet',
        date: '2024-01-01',
        startTime: '25:00',
      }).ok,
    ).toBe(false)
    expect(
      createCalendarEvent([], {
        title: 'Meet',
        date: '2024-01-01',
        startTime: '15:00',
        endTime: '14:00',
      }).ok,
    ).toBe(false)

    const first = createCalendarEvent([], {
      title: 'One',
      date: '2024-01-01',
    })
    expect(first.ok).toBe(true)
    if (!first.ok) return
    const dup = upsertCalendarEvent([first.event], {
      id: first.event.id,
      title: 'Clash',
      date: '2024-01-02',
    })
    // Same id upsert replaces rather than duplicates
    expect(dup.ok).toBe(true)
    if (!dup.ok) return
    expect(dup.events).toHaveLength(1)
    expect(dup.event.title).toBe('Clash')

    const forcedDup = validateCalendarEvent(
      {
        id: first.event.id,
        title: 'Other',
        date: '2024-01-03',
      },
      [first.event],
    )
    expect(forcedDup.ok).toBe(false)
    if (forcedDup.ok) return
    expect(forcedDup.error).toBe('id_duplicate')
  })

  test('sanitizes persistence payloads and drops invalid / duplicate ids', () => {
    const cleaned = sanitizeCalendarEvents([
      {
        id: 'a',
        title: 'Valid',
        date: '2024-05-01',
        startTime: '09:00',
      },
      {
        id: 'a',
        title: 'Duplicate id',
        date: '2024-05-02',
      },
      {
        id: 'b',
        title: '',
        date: '2024-05-03',
      },
      {
        id: 'c',
        title: 'Bad date',
        date: 'not-a-date',
      },
      {
        id: 'd',
        title: 'Bad range',
        date: '2024-05-04',
        startTime: '18:00',
        endTime: '09:00',
      },
      null,
      'oops',
    ])

    expect(cleaned.map((event) => event.id)).toEqual(['a'])
    expect(cleaned[0]?.title).toBe('Valid')

    const store = sanitizeCalendarStore({
      version: 1,
      events: cleaned,
      remindersEnabled: true,
    })
    expect(store.version).toBe(1)
    expect(store.remindersEnabled).toBe(true)
    expect(store.events).toHaveLength(1)

    expect(sanitizeCalendarStore(null).events).toEqual([])
    expect(sanitizeCalendarStore({ version: 99, events: [] }).events).toEqual(
      [],
    )
    expect(
      sanitizeCalendarStore({
        version: 1,
        events: [{ id: 'x', title: 'Ok', date: '2024-01-01' }],
        remindersEnabled: 'yes',
      }).remindersEnabled,
    ).toBe(false)
  })
})
