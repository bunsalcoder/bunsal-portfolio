import type { WorldClockCity, WorldClockCityView } from './types'

const PART_CACHE = new Map<string, Intl.DateTimeFormat>()

function formatter(timeZone: string, options: Intl.DateTimeFormatOptions) {
  const key = `${timeZone}|${JSON.stringify(options)}`
  let cached = PART_CACHE.get(key)
  if (!cached) {
    cached = new Intl.DateTimeFormat('en-US', { timeZone, ...options })
    PART_CACHE.set(key, cached)
  }
  return cached
}

function partValue(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
) {
  return parts.find((part) => part.type === type)?.value ?? ''
}

/** Local wall-clock hour (0–23) in the given IANA timezone. */
export function hourInTimezone(date: Date, timeZone: string): number {
  const parts = formatter(timeZone, {
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const hour = Number(partValue(parts, 'hour'))
  return Number.isFinite(hour) ? hour : 0
}

/**
 * Approximate day/night from local hour.
 * Avoids sunrise/sunset APIs; 06:00–17:59 = day.
 */
export function isDaytimeInTimezone(date: Date, timeZone: string): boolean {
  const hour = hourInTimezone(date, timeZone)
  return hour >= 6 && hour < 18
}

/** Calendar YYYY-MM-DD in the given timezone (for date-diff checks). */
export function calendarDateInTimezone(date: Date, timeZone: string): string {
  const parts = formatter(timeZone, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const year = partValue(parts, 'year')
  const month = partValue(parts, 'month')
  const day = partValue(parts, 'day')
  return `${year}-${month}-${day}`
}

export function formatCityTime(
  date: Date,
  timeZone: string,
  options?: { withSeconds?: boolean },
): string {
  return formatter(timeZone, {
    hour: 'numeric',
    minute: '2-digit',
    ...(options?.withSeconds ? { second: '2-digit' } : {}),
  }).format(date)
}

export function formatCityDate(date: Date, timeZone: string): string {
  return formatter(timeZone, {
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function formatCityWeekday(date: Date, timeZone: string): string {
  return formatter(timeZone, {
    weekday: 'short',
  }).format(date)
}

function readTimezoneName(
  date: Date,
  timeZone: string,
  timeZoneName: 'short' | 'longOffset',
): string {
  return partValue(
    formatter(timeZone, { timeZoneName }).formatToParts(date),
    'timeZoneName',
  ).trim()
}

function normalizeOffsetLabel(name: string): string | null {
  const match = name.match(/([+-])(\d{1,2})(?::?(\d{2}))?/)
  if (match) {
    const sign = match[1] ?? '+'
    const hours = (match[2] ?? '0').padStart(2, '0')
    const minutes = (match[3] ?? '00').padStart(2, '0')
    return `UTC${sign}${hours}:${minutes}`
  }
  if (/^(GMT|UTC)$/i.test(name)) return 'UTC+00:00'
  return null
}

/**
 * Short timezone name from Intl (e.g. GMT+7, EST, JST).
 * Falls back to a computed UTC offset label when abbreviation is empty.
 */
export function formatTimezoneAbbreviation(
  date: Date,
  timeZone: string,
): string {
  const name = readTimezoneName(date, timeZone, 'short')
  if (name) return name
  return formatUtcOffset(date, timeZone)
}

/** Explicit UTC offset such as UTC+07:00 / UTC-04:00 (DST-aware via Intl). */
export function formatUtcOffset(date: Date, timeZone: string): string {
  const longName = readTimezoneName(date, timeZone, 'longOffset')
  const fromLong = normalizeOffsetLabel(longName)
  if (fromLong) return fromLong
  if (longName) return longName.replace(/^GMT/i, 'UTC')

  const shortName = readTimezoneName(date, timeZone, 'short')
  const fromShort = normalizeOffsetLabel(shortName)
  if (fromShort) return fromShort
  if (shortName) return shortName
  return 'UTC'
}

export function buildCityView(
  city: WorldClockCity,
  now: Date,
  visitorTimeZone: string = Intl.DateTimeFormat().resolvedOptions().timeZone ||
    'UTC',
  options?: { withSeconds?: boolean },
): WorldClockCityView {
  const timeLabel = formatCityTime(now, city.timezone, options)
  const dateLabel = formatCityDate(now, city.timezone)
  const weekdayLabel = formatCityWeekday(now, city.timezone)
  const abbreviation = formatTimezoneAbbreviation(now, city.timezone)
  const offsetLabel = formatUtcOffset(now, city.timezone)
  const isDaytime = isDaytimeInTimezone(now, city.timezone)
  const dateDiffers =
    calendarDateInTimezone(now, city.timezone) !==
    calendarDateInTimezone(now, visitorTimeZone)

  return {
    ...city,
    timeLabel,
    dateLabel,
    weekdayLabel,
    offsetLabel,
    abbreviation,
    isDaytime,
    dateDiffers,
  }
}

export function buildCityViews(
  cities: readonly WorldClockCity[],
  now: Date,
  visitorTimeZone?: string,
  options?: { withSeconds?: boolean },
): WorldClockCityView[] {
  return cities.map((city) =>
    buildCityView(city, now, visitorTimeZone, options),
  )
}
