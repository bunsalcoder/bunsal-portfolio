/**
 * Local-timezone calendar math.
 * Prefer civil YYYY-MM-DD keys over UTC Date parsing to avoid day shifts.
 */

import type { CalendarCell, CalendarDateKey, CalendarMonth } from './types'

const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/
const TIME_KEY_RE = /^([01]\d|2[0-3]):([0-5]\d)$/

/** Sunday-first weekday labels (short). */
export const WEEKDAY_LABELS_SHORT = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
] as const

export function isLeapYear(year: number): boolean {
  if (!Number.isInteger(year)) return false
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

/** Days in a month using the Date constructor (handles leap years). */
export function daysInMonth(year: number, month: number): number {
  if (!Number.isInteger(year) || !Number.isInteger(month)) return 0
  if (month < 0 || month > 11) return 0
  // Day 0 of next month = last day of this month (local).
  return new Date(year, month + 1, 0).getDate()
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function toDateKey(year: number, month: number, day: number): CalendarDateKey {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`
}

/** Format a Date as a local civil YYYY-MM-DD key (no UTC conversion). */
export function dateToLocalKey(date: Date): CalendarDateKey {
  return toDateKey(date.getFullYear(), date.getMonth(), date.getDate())
}

export function todayKey(now: Date = new Date()): CalendarDateKey {
  return dateToLocalKey(now)
}

export function parseDateKey(
  key: string,
): { year: number; month: number; day: number } | null {
  const match = DATE_KEY_RE.exec(key)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null
  }
  if (month < 0 || month > 11) return null
  const dim = daysInMonth(year, month)
  if (day < 1 || day > dim) return null
  return { year, month, day }
}

export function isValidDateKey(key: string): key is CalendarDateKey {
  return parseDateKey(key) !== null
}

export function isValidTimeKey(value: string): boolean {
  return TIME_KEY_RE.test(value)
}

/**
 * Local noon Date for a civil key — noon avoids DST edge cases when
 * comparing day boundaries.
 */
export function localDateFromKey(key: CalendarDateKey): Date | null {
  const parts = parseDateKey(key)
  if (!parts) return null
  return new Date(parts.year, parts.month, parts.day, 12, 0, 0, 0)
}

export function compareDateKeys(a: CalendarDateKey, b: CalendarDateKey): number {
  if (a === b) return 0
  return a < b ? -1 : 1
}

export function compareTimeKeys(a: string, b: string): number {
  if (a === b) return 0
  return a < b ? -1 : 1
}

export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): CalendarMonth {
  const index = year * 12 + month + delta
  const nextYear = Math.floor(index / 12)
  const nextMonth = ((index % 12) + 12) % 12
  return { year: nextYear, month: nextMonth }
}

export function monthLabel(year: number, month: number, locale?: string): string {
  const date = new Date(year, month, 1, 12, 0, 0, 0)
  return date.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
}

export function formatDateKeyLabel(
  key: CalendarDateKey,
  locale?: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = localDateFromKey(key)
  if (!date) return key
  return date.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  })
}

export function formatTimeKeyLabel(time: string, locale?: string): string {
  if (!isValidTimeKey(time)) return time
  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date.toLocaleTimeString(locale, {
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * Build a 6×7 Sunday-first month grid including leading/trailing days
 * from adjacent months.
 */
export function buildMonthGrid(
  year: number,
  month: number,
  today: CalendarDateKey = todayKey(),
  weekStartsOn: 0 | 1 = 0,
): CalendarCell[] {
  const dim = daysInMonth(year, month)
  if (dim === 0) return []

  const first = new Date(year, month, 1, 12, 0, 0, 0)
  const firstWeekday = first.getDay() // 0 = Sunday
  const leading =
    weekStartsOn === 0
      ? firstWeekday
      : (firstWeekday + 6) % 7

  const cells: CalendarCell[] = []
  const total = 42 // 6 weeks

  for (let index = 0; index < total; index += 1) {
    const offset = index - leading
    let cellYear = year
    let cellMonth = month
    let cellDay: number

    if (offset < 0) {
      const prev = shiftMonth(year, month, -1)
      cellYear = prev.year
      cellMonth = prev.month
      cellDay = daysInMonth(prev.year, prev.month) + offset + 1
    } else if (offset >= dim) {
      const next = shiftMonth(year, month, 1)
      cellYear = next.year
      cellMonth = next.month
      cellDay = offset - dim + 1
    } else {
      cellDay = offset + 1
    }

    const dateKey = toDateKey(cellYear, cellMonth, cellDay)
    cells.push({
      dateKey,
      day: cellDay,
      year: cellYear,
      month: cellMonth,
      inMonth: cellYear === year && cellMonth === month,
      isToday: dateKey === today,
    })
  }

  return cells
}

export function monthFromDateKey(key: CalendarDateKey): CalendarMonth | null {
  const parts = parseDateKey(key)
  if (!parts) return null
  return { year: parts.year, month: parts.month }
}

export function weekdayLabels(weekStartsOn: 0 | 1 = 0): readonly string[] {
  if (weekStartsOn === 0) return WEEKDAY_LABELS_SHORT
  return [
    ...WEEKDAY_LABELS_SHORT.slice(1),
    WEEKDAY_LABELS_SHORT[0],
  ]
}
