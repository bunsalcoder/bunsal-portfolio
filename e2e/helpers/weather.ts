import type { Page } from '@playwright/test'

/** Minimal valid Open-Meteo forecast fixture (metric). */
export function mockForecastPayload(overrides?: {
  temperature?: number
  weatherCode?: number
  cityLabel?: string
}) {
  const temperature = overrides?.temperature ?? 31.2
  const weatherCode = overrides?.weatherCode ?? 2
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  const day = (offset: number) => {
    const date = new Date(now)
    date.setDate(date.getDate() + offset)
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  }
  const hourIso = (offsetHours: number) => {
    const date = new Date(now)
    date.setMinutes(0, 0, 0)
    date.setHours(date.getHours() + offsetHours)
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:00`
  }

  const hourlyTimes = Array.from({ length: 24 }, (_, i) => hourIso(i))
  const dailyTimes = Array.from({ length: 7 }, (_, i) => day(i))

  return {
    latitude: 11.557,
    longitude: 104.929,
    timezone: 'Asia/Phnom_Penh',
    current: {
      time: hourIso(0),
      temperature_2m: temperature,
      relative_humidity_2m: 68,
      apparent_temperature: temperature + 2,
      precipitation: 0.1,
      weather_code: weatherCode,
      wind_speed_10m: 12.4,
      wind_direction_10m: 180,
      is_day: 1,
    },
    hourly: {
      time: hourlyTimes,
      temperature_2m: hourlyTimes.map((_, i) => temperature - (i % 5)),
      weather_code: hourlyTimes.map(() => weatherCode),
      precipitation_probability: hourlyTimes.map((_, i) => (i * 7) % 60),
    },
    daily: {
      time: dailyTimes,
      weather_code: dailyTimes.map((_, i) => (i === 3 ? 95 : weatherCode)),
      temperature_2m_max: dailyTimes.map(() => temperature + 3),
      temperature_2m_min: dailyTimes.map(() => temperature - 5),
      sunrise: dailyTimes.map((d) => `${d}T05:52`),
      sunset: dailyTimes.map((d) => `${d}T17:48`),
    },
  }
}

export function mockGeocodingPayload() {
  return {
    results: [
      {
        id: 1821306,
        name: 'Phnom Penh',
        latitude: 11.56245,
        longitude: 104.91601,
        country: 'Cambodia',
        country_code: 'KH',
        admin1: 'Phnom Penh',
        timezone: 'Asia/Phnom_Penh',
      },
      {
        id: 1850147,
        name: 'Tokyo',
        latitude: 35.6895,
        longitude: 139.69171,
        country: 'Japan',
        country_code: 'JP',
        admin1: 'Tokyo',
        timezone: 'Asia/Tokyo',
      },
    ],
  }
}

/** Fulfill Open-Meteo geocoding + forecast with controlled fixtures. */
export async function mockOpenMeteoSuccess(
  page: Page,
  options?: { temperature?: number; weatherCode?: number },
) {
  const forecastHits: string[] = []
  const geocodeHits: string[] = []

  await page.route(/geocoding-api\.open-meteo\.com/i, async (route) => {
    geocodeHits.push(route.request().url())
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockGeocodingPayload()),
    })
  })

  await page.route(/api\.open-meteo\.com\/v1\/forecast/i, async (route) => {
    forecastHits.push(route.request().url())
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockForecastPayload(options)),
    })
  })

  return { forecastHits, geocodeHits }
}

/** Force forecast failures while allowing geocoding to succeed. */
export async function mockOpenMeteoForecastFailure(page: Page, status = 503) {
  await page.route(/geocoding-api\.open-meteo\.com/i, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(mockGeocodingPayload()),
    })
  })

  await page.route(/api\.open-meteo\.com\/v1\/forecast/i, async (route) => {
    await route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify({ error: true, reason: 'unavailable' }),
    })
  })
}

/** Abort all Open-Meteo traffic (network-down simulation). */
export async function blockOpenMeteo(page: Page) {
  const hits: string[] = []
  await page.route(/open-meteo\.com/i, async (route) => {
    hits.push(route.request().url())
    await route.abort()
  })
  return hits
}

/** Clear weather storage once before first document load (not on later reloads). */
export async function clearStoredWeather(page: Page) {
  await page.addInitScript(() => {
    try {
      const flagKey = 'os-weather-smoke-cleared'
      if (sessionStorage.getItem(flagKey) === '1') return
      localStorage.removeItem('os-weather')
      sessionStorage.setItem(flagKey, '1')
    } catch {
      // Ignore quota / private-mode failures in smoke setup.
    }
  })
}
