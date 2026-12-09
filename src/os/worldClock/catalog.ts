import type { WorldClockCatalogEntry, WorldClockCity } from './types'

/**
 * Curated searchable city / IANA timezone entries.
 * No network calls — visitors search this list only.
 */
export const WORLD_CLOCK_CATALOG: readonly WorldClockCatalogEntry[] = [
  {
    city: 'Phnom Penh',
    timezone: 'Asia/Phnom_Penh',
    region: 'Cambodia',
    aliases: ['cambodia', 'kh'],
  },
  {
    city: 'Bangkok',
    timezone: 'Asia/Bangkok',
    region: 'Thailand',
    aliases: ['thailand'],
  },
  {
    city: 'Ho Chi Minh City',
    timezone: 'Asia/Ho_Chi_Minh',
    region: 'Vietnam',
    aliases: ['saigon', 'vietnam', 'hcmc'],
  },
  {
    city: 'Singapore',
    timezone: 'Asia/Singapore',
    region: 'Singapore',
  },
  {
    city: 'Kuala Lumpur',
    timezone: 'Asia/Kuala_Lumpur',
    region: 'Malaysia',
  },
  {
    city: 'Jakarta',
    timezone: 'Asia/Jakarta',
    region: 'Indonesia',
  },
  {
    city: 'Manila',
    timezone: 'Asia/Manila',
    region: 'Philippines',
  },
  {
    city: 'Hong Kong',
    timezone: 'Asia/Hong_Kong',
    region: 'Hong Kong',
  },
  {
    city: 'Taipei',
    timezone: 'Asia/Taipei',
    region: 'Taiwan',
  },
  {
    city: 'Tokyo',
    timezone: 'Asia/Tokyo',
    region: 'Japan',
    aliases: ['japan'],
  },
  {
    city: 'Seoul',
    timezone: 'Asia/Seoul',
    region: 'South Korea',
    aliases: ['korea'],
  },
  {
    city: 'Shanghai',
    timezone: 'Asia/Shanghai',
    region: 'China',
  },
  {
    city: 'Beijing',
    timezone: 'Asia/Shanghai',
    region: 'China',
    aliases: ['peking'],
  },
  {
    city: 'Mumbai',
    timezone: 'Asia/Kolkata',
    region: 'India',
    aliases: ['bombay', 'india'],
  },
  {
    city: 'New Delhi',
    timezone: 'Asia/Kolkata',
    region: 'India',
    aliases: ['delhi'],
  },
  {
    city: 'Dubai',
    timezone: 'Asia/Dubai',
    region: 'United Arab Emirates',
    aliases: ['uae'],
  },
  {
    city: 'Riyadh',
    timezone: 'Asia/Riyadh',
    region: 'Saudi Arabia',
  },
  {
    city: 'Tel Aviv',
    timezone: 'Asia/Jerusalem',
    region: 'Israel',
  },
  {
    city: 'Moscow',
    timezone: 'Europe/Moscow',
    region: 'Russia',
  },
  {
    city: 'Istanbul',
    timezone: 'Europe/Istanbul',
    region: 'Türkiye',
    aliases: ['turkey'],
  },
  {
    city: 'Athens',
    timezone: 'Europe/Athens',
    region: 'Greece',
  },
  {
    city: 'Cairo',
    timezone: 'Africa/Cairo',
    region: 'Egypt',
  },
  {
    city: 'Johannesburg',
    timezone: 'Africa/Johannesburg',
    region: 'South Africa',
  },
  {
    city: 'Lagos',
    timezone: 'Africa/Lagos',
    region: 'Nigeria',
  },
  {
    city: 'Nairobi',
    timezone: 'Africa/Nairobi',
    region: 'Kenya',
  },
  {
    city: 'London',
    timezone: 'Europe/London',
    region: 'United Kingdom',
    aliases: ['uk', 'britain', 'england'],
  },
  {
    city: 'Dublin',
    timezone: 'Europe/Dublin',
    region: 'Ireland',
  },
  {
    city: 'Lisbon',
    timezone: 'Europe/Lisbon',
    region: 'Portugal',
  },
  {
    city: 'Paris',
    timezone: 'Europe/Paris',
    region: 'France',
  },
  {
    city: 'Madrid',
    timezone: 'Europe/Madrid',
    region: 'Spain',
  },
  {
    city: 'Berlin',
    timezone: 'Europe/Berlin',
    region: 'Germany',
  },
  {
    city: 'Amsterdam',
    timezone: 'Europe/Amsterdam',
    region: 'Netherlands',
  },
  {
    city: 'Brussels',
    timezone: 'Europe/Brussels',
    region: 'Belgium',
  },
  {
    city: 'Zurich',
    timezone: 'Europe/Zurich',
    region: 'Switzerland',
  },
  {
    city: 'Rome',
    timezone: 'Europe/Rome',
    region: 'Italy',
  },
  {
    city: 'Stockholm',
    timezone: 'Europe/Stockholm',
    region: 'Sweden',
  },
  {
    city: 'Oslo',
    timezone: 'Europe/Oslo',
    region: 'Norway',
  },
  {
    city: 'Copenhagen',
    timezone: 'Europe/Copenhagen',
    region: 'Denmark',
  },
  {
    city: 'Helsinki',
    timezone: 'Europe/Helsinki',
    region: 'Finland',
  },
  {
    city: 'Warsaw',
    timezone: 'Europe/Warsaw',
    region: 'Poland',
  },
  {
    city: 'Vienna',
    timezone: 'Europe/Vienna',
    region: 'Austria',
  },
  {
    city: 'Prague',
    timezone: 'Europe/Prague',
    region: 'Czechia',
  },
  {
    city: 'Budapest',
    timezone: 'Europe/Budapest',
    region: 'Hungary',
  },
  {
    city: 'Bucharest',
    timezone: 'Europe/Bucharest',
    region: 'Romania',
  },
  {
    city: 'Reykjavik',
    timezone: 'Atlantic/Reykjavik',
    region: 'Iceland',
  },
  {
    city: 'New York',
    timezone: 'America/New_York',
    region: 'United States',
    aliases: ['nyc', 'usa', 'america'],
  },
  {
    city: 'Boston',
    timezone: 'America/New_York',
    region: 'United States',
  },
  {
    city: 'Washington, D.C.',
    timezone: 'America/New_York',
    region: 'United States',
    aliases: ['dc', 'washington'],
  },
  {
    city: 'Toronto',
    timezone: 'America/Toronto',
    region: 'Canada',
  },
  {
    city: 'Montreal',
    timezone: 'America/Toronto',
    region: 'Canada',
  },
  {
    city: 'Chicago',
    timezone: 'America/Chicago',
    region: 'United States',
  },
  {
    city: 'Houston',
    timezone: 'America/Chicago',
    region: 'United States',
  },
  {
    city: 'Mexico City',
    timezone: 'America/Mexico_City',
    region: 'Mexico',
  },
  {
    city: 'Denver',
    timezone: 'America/Denver',
    region: 'United States',
  },
  {
    city: 'Phoenix',
    timezone: 'America/Phoenix',
    region: 'United States',
  },
  {
    city: 'Los Angeles',
    timezone: 'America/Los_Angeles',
    region: 'United States',
    aliases: ['la', 'california'],
  },
  {
    city: 'San Francisco',
    timezone: 'America/Los_Angeles',
    region: 'United States',
    aliases: ['sf', 'bay area'],
  },
  {
    city: 'Seattle',
    timezone: 'America/Los_Angeles',
    region: 'United States',
  },
  {
    city: 'Vancouver',
    timezone: 'America/Vancouver',
    region: 'Canada',
  },
  {
    city: 'Anchorage',
    timezone: 'America/Anchorage',
    region: 'United States',
  },
  {
    city: 'Honolulu',
    timezone: 'Pacific/Honolulu',
    region: 'United States',
    aliases: ['hawaii'],
  },
  {
    city: 'São Paulo',
    timezone: 'America/Sao_Paulo',
    region: 'Brazil',
    aliases: ['sao paulo', 'brazil'],
  },
  {
    city: 'Buenos Aires',
    timezone: 'America/Argentina/Buenos_Aires',
    region: 'Argentina',
  },
  {
    city: 'Santiago',
    timezone: 'America/Santiago',
    region: 'Chile',
  },
  {
    city: 'Lima',
    timezone: 'America/Lima',
    region: 'Peru',
  },
  {
    city: 'Bogotá',
    timezone: 'America/Bogota',
    region: 'Colombia',
    aliases: ['bogota'],
  },
  {
    city: 'Sydney',
    timezone: 'Australia/Sydney',
    region: 'Australia',
  },
  {
    city: 'Melbourne',
    timezone: 'Australia/Melbourne',
    region: 'Australia',
  },
  {
    city: 'Brisbane',
    timezone: 'Australia/Brisbane',
    region: 'Australia',
  },
  {
    city: 'Perth',
    timezone: 'Australia/Perth',
    region: 'Australia',
  },
  {
    city: 'Auckland',
    timezone: 'Pacific/Auckland',
    region: 'New Zealand',
    aliases: ['nz'],
  },
  {
    city: 'UTC',
    timezone: 'UTC',
    region: 'Coordinated Universal Time',
    aliases: ['gmt', 'zulu'],
  },
] as const

export const DEFAULT_WORLD_CLOCK_CITIES: readonly WorldClockCity[] = [
  {
    id: 'asia-phnom-penh',
    city: 'Phnom Penh',
    timezone: 'Asia/Phnom_Penh',
    region: 'Cambodia',
  },
  {
    id: 'europe-london',
    city: 'London',
    timezone: 'Europe/London',
    region: 'United Kingdom',
  },
  {
    id: 'america-new-york',
    city: 'New York',
    timezone: 'America/New_York',
    region: 'United States',
  },
  {
    id: 'asia-tokyo',
    city: 'Tokyo',
    timezone: 'Asia/Tokyo',
    region: 'Japan',
  },
] as const

function normalizeSearch(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function catalogEntryToCity(
  entry: WorldClockCatalogEntry,
): WorldClockCity {
  const slug = entry.city
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return {
    id: `${slug}--${entry.timezone}`,
    city: entry.city,
    timezone: entry.timezone,
    region: entry.region,
  }
}

/** Search curated catalog entries by city, region, timezone, or alias. */
export function searchWorldClockCatalog(
  query: string,
  limit = 12,
): WorldClockCatalogEntry[] {
  const needle = normalizeSearch(query)
  if (!needle) return []

  const scored: { entry: WorldClockCatalogEntry; score: number }[] = []

  for (const entry of WORLD_CLOCK_CATALOG) {
    const city = normalizeSearch(entry.city)
    const region = normalizeSearch(entry.region)
    const zone = normalizeSearch(entry.timezone)
    const aliases = (entry.aliases ?? []).map(normalizeSearch)

    let score = 0
    if (city === needle) score = 100
    else if (city.startsWith(needle)) score = 90
    else if (city.includes(needle)) score = 70
    else if (aliases.some((alias) => alias === needle || alias.startsWith(needle)))
      score = 65
    else if (aliases.some((alias) => alias.includes(needle))) score = 55
    else if (region.startsWith(needle) || region.includes(needle)) score = 45
    else if (zone.includes(needle.replace(/\s+/g, '_'))) score = 35
    else continue

    scored.push({ entry, score })
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.entry.city.localeCompare(b.entry.city)
  })

  return scored.slice(0, limit).map((item) => item.entry)
}

export function isSupportedTimezone(timezone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone }).format(new Date())
    return true
  } catch {
    return false
  }
}
