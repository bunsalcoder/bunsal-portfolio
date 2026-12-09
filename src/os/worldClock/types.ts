/**
 * World Clock widget types.
 * Times are derived via Intl + IANA zones — never hardcoded offsets.
 */

export type WorldClockCity = {
  /** Stable identity; timezone is the duplicate key. */
  id: string
  /** Display name shown in the widget. */
  city: string
  /** IANA timezone identifier (e.g. Asia/Phnom_Penh). */
  timezone: string
  /** Optional region / country label for search results. */
  region?: string
}

export type WorldClockCityView = WorldClockCity & {
  timeLabel: string
  dateLabel: string
  weekdayLabel: string
  offsetLabel: string
  abbreviation: string
  isDaytime: boolean
  /** True when the city's calendar date differs from the visitor's local date. */
  dateDiffers: boolean
}

export type WorldClockCatalogEntry = {
  city: string
  timezone: string
  region: string
  /** Extra tokens used only for search matching. */
  aliases?: readonly string[]
}
