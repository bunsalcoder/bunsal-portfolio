/**
 * Open-Meteo weather client (geocoding + forecast).
 *
 * Free non-commercial API — no key required. Suitable for this portfolio
 * demo only; commercial products need Open-Meteo’s commercial terms.
 *
 * Docs: https://open-meteo.com/en/docs
 * Geocoding: https://geocoding-api.open-meteo.com/v1/search
 * Forecast: https://api.open-meteo.com/v1/forecast
 */

import { roundCoordinate } from '../os/weather/storage'
import type {
  CurrentWeather,
  DailyForecastItem,
  GeocodingResult,
  HourlyForecastItem,
  WeatherError,
  WeatherLocation,
  WeatherSnapshot,
} from '../os/weather/types'

export const GEOCODING_URL =
  'https://geocoding-api.open-meteo.com/v1/search'
export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'

/** How long a successful forecast is considered fresh before background refresh. */
export const WEATHER_REFRESH_MS = 15 * 60 * 1000

const CURRENT_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'precipitation',
  'weather_code',
  'wind_speed_10m',
  'wind_direction_10m',
  'is_day',
] as const

const HOURLY_FIELDS = [
  'temperature_2m',
  'weather_code',
  'precipitation_probability',
] as const

const DAILY_FIELDS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'sunrise',
  'sunset',
] as const

type OpenMeteoGeocodingResponse = {
  results?: Array<{
    id?: number
    name?: string
    latitude?: number
    longitude?: number
    country?: string
    country_code?: string
    admin1?: string
    timezone?: string
  }>
}

type OpenMeteoForecastResponse = {
  latitude?: number
  longitude?: number
  timezone?: string
  current?: {
    time?: string
    temperature_2m?: number
    relative_humidity_2m?: number
    apparent_temperature?: number
    precipitation?: number
    weather_code?: number
    wind_speed_10m?: number
    wind_direction_10m?: number
    is_day?: number
  }
  hourly?: {
    time?: string[]
    temperature_2m?: Array<number | null>
    weather_code?: Array<number | null>
    precipitation_probability?: Array<number | null>
  }
  daily?: {
    time?: string[]
    weather_code?: Array<number | null>
    temperature_2m_max?: Array<number | null>
    temperature_2m_min?: Array<number | null>
    sunrise?: string[]
    sunset?: string[]
  }
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function weatherError(
  code: WeatherError['code'],
  message: string,
): WeatherError {
  return { code, message }
}

async function fetchJson<T>(
  url: string,
  signal?: AbortSignal,
): Promise<{ ok: true; data: T } | { ok: false; error: WeatherError }> {
  try {
    const response = await fetch(url, {
      signal,
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) {
      return {
        ok: false,
        error: weatherError(
          'api_unavailable',
          'Weather service is temporarily unavailable.',
        ),
      }
    }

    const data = (await response.json()) as T
    return { ok: true, data }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return {
        ok: false,
        error: weatherError('unknown', 'Request cancelled.'),
      }
    }
    return {
      ok: false,
      error: weatherError(
        'network',
        'Unable to reach the weather service. Check your connection.',
      ),
    }
  }
}

/** Search cities via Open-Meteo geocoding. */
export async function searchCities(
  query: string,
  signal?: AbortSignal,
): Promise<
  | { ok: true; results: GeocodingResult[] }
  | { ok: false; error: WeatherError }
> {
  const trimmed = query.trim()
  if (trimmed.length < 2) {
    return { ok: true, results: [] }
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: '8',
    language: 'en',
    format: 'json',
  })

  const result = await fetchJson<OpenMeteoGeocodingResponse>(
    `${GEOCODING_URL}?${params.toString()}`,
    signal,
  )

  if (!result.ok) return result

  const results: GeocodingResult[] = (result.data.results ?? [])
    .filter(
      (item) =>
        isFiniteNumber(item.id) &&
        typeof item.name === 'string' &&
        isFiniteNumber(item.latitude) &&
        isFiniteNumber(item.longitude) &&
        typeof item.country === 'string',
    )
    .map((item) => ({
      id: item.id as number,
      name: item.name as string,
      latitude: roundCoordinate(item.latitude as number),
      longitude: roundCoordinate(item.longitude as number),
      country: item.country as string,
      countryCode:
        typeof item.country_code === 'string' ? item.country_code : '',
      admin1: typeof item.admin1 === 'string' ? item.admin1 : undefined,
      timezone: typeof item.timezone === 'string' ? item.timezone : undefined,
    }))

  return { ok: true, results }
}

export function geocodingResultToLocation(
  result: GeocodingResult,
): WeatherLocation {
  return {
    id: `geo-${result.id}`,
    name: result.name,
    country: result.country,
    admin1: result.admin1,
    latitude: result.latitude,
    longitude: result.longitude,
    source: 'manual',
  }
}

export function geolocationToLocation(
  latitude: number,
  longitude: number,
  label = 'Current location',
): WeatherLocation {
  return {
    id: `device-${roundCoordinate(latitude)}-${roundCoordinate(longitude)}`,
    name: label,
    country: '',
    latitude: roundCoordinate(latitude),
    longitude: roundCoordinate(longitude),
    source: 'geolocation',
  }
}

function buildForecastUrl(location: WeatherLocation): string {
  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    timezone: 'auto',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
    forecast_days: '7',
    current: CURRENT_FIELDS.join(','),
    hourly: HOURLY_FIELDS.join(','),
    daily: DAILY_FIELDS.join(','),
  })
  return `${FORECAST_URL}?${params.toString()}`
}

function parseCurrent(
  current: NonNullable<OpenMeteoForecastResponse['current']>,
): CurrentWeather | null {
  if (
    typeof current.time !== 'string' ||
    !isFiniteNumber(current.temperature_2m) ||
    !isFiniteNumber(current.relative_humidity_2m) ||
    !isFiniteNumber(current.apparent_temperature) ||
    !isFiniteNumber(current.precipitation) ||
    !isFiniteNumber(current.weather_code) ||
    !isFiniteNumber(current.wind_speed_10m) ||
    !isFiniteNumber(current.wind_direction_10m)
  ) {
    return null
  }

  return {
    temperature: current.temperature_2m,
    apparentTemperature: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    precipitation: current.precipitation,
    weatherCode: current.weather_code,
    windSpeed: current.wind_speed_10m,
    windDirection: current.wind_direction_10m,
    time: current.time,
    isDay: current.is_day === 1,
  }
}

function parseHourly(
  hourly: NonNullable<OpenMeteoForecastResponse['hourly']>,
): HourlyForecastItem[] | null {
  const times = hourly.time
  const temps = hourly.temperature_2m
  const codes = hourly.weather_code
  const probs = hourly.precipitation_probability

  if (
    !Array.isArray(times) ||
    !Array.isArray(temps) ||
    !Array.isArray(codes) ||
    !Array.isArray(probs) ||
    times.length === 0
  ) {
    return null
  }

  const length = Math.min(
    times.length,
    temps.length,
    codes.length,
    probs.length,
  )
  const items: HourlyForecastItem[] = []

  for (let i = 0; i < length; i += 1) {
    const time = times[i]
    const temperature = temps[i]
    const weatherCode = codes[i]
    const precipitationProbability = probs[i]
    if (
      typeof time !== 'string' ||
      !isFiniteNumber(temperature) ||
      !isFiniteNumber(weatherCode) ||
      !isFiniteNumber(precipitationProbability)
    ) {
      continue
    }
    items.push({
      time,
      temperature,
      weatherCode,
      precipitationProbability,
    })
  }

  return items.length > 0 ? items : null
}

function parseDaily(
  daily: NonNullable<OpenMeteoForecastResponse['daily']>,
): DailyForecastItem[] | null {
  const dates = daily.time
  const codes = daily.weather_code
  const maxes = daily.temperature_2m_max
  const mins = daily.temperature_2m_min
  const sunrises = daily.sunrise
  const sunsets = daily.sunset

  if (
    !Array.isArray(dates) ||
    !Array.isArray(codes) ||
    !Array.isArray(maxes) ||
    !Array.isArray(mins) ||
    !Array.isArray(sunrises) ||
    !Array.isArray(sunsets) ||
    dates.length === 0
  ) {
    return null
  }

  const length = Math.min(
    dates.length,
    codes.length,
    maxes.length,
    mins.length,
    sunrises.length,
    sunsets.length,
  )
  const items: DailyForecastItem[] = []

  for (let i = 0; i < length; i += 1) {
    const date = dates[i]
    const weatherCode = codes[i]
    const temperatureMax = maxes[i]
    const temperatureMin = mins[i]
    const sunrise = sunrises[i]
    const sunset = sunsets[i]
    if (
      typeof date !== 'string' ||
      !isFiniteNumber(weatherCode) ||
      !isFiniteNumber(temperatureMax) ||
      !isFiniteNumber(temperatureMin) ||
      typeof sunrise !== 'string' ||
      typeof sunset !== 'string'
    ) {
      continue
    }
    items.push({
      date,
      weatherCode,
      temperatureMax,
      temperatureMin,
      sunrise,
      sunset,
    })
  }

  return items.length > 0 ? items : null
}

/**
 * Validate and normalize a forecast JSON payload.
 * Exported for unit tests with controlled fixtures.
 */
export function parseForecastResponse(
  data: unknown,
  location: WeatherLocation,
  fetchedAt = new Date().toISOString(),
): WeatherSnapshot | null {
  if (!data || typeof data !== 'object') return null
  const payload = data as OpenMeteoForecastResponse

  if (
    typeof payload.timezone !== 'string' ||
    !payload.current ||
    !payload.hourly ||
    !payload.daily
  ) {
    return null
  }

  const current = parseCurrent(payload.current)
  const hourly = parseHourly(payload.hourly)
  const daily = parseDaily(payload.daily)

  if (!current || !hourly || !daily) return null

  return {
    location,
    timezone: payload.timezone,
    current,
    hourly,
    daily,
    fetchedAt,
  }
}

/** Fetch forecast for a stored location (always metric / Celsius). */
export async function fetchForecast(
  location: WeatherLocation,
  signal?: AbortSignal,
): Promise<
  | { ok: true; snapshot: WeatherSnapshot }
  | { ok: false; error: WeatherError }
> {
  const result = await fetchJson<OpenMeteoForecastResponse>(
    buildForecastUrl(location),
    signal,
  )

  if (!result.ok) return result

  const snapshot = parseForecastResponse(result.data, location)
  if (!snapshot) {
    return {
      ok: false,
      error: weatherError(
        'invalid_response',
        'Weather data from the service was incomplete.',
      ),
    }
  }

  return { ok: true, snapshot }
}

/** Request a one-shot browser geolocation fix (no continuous tracking). */
export function requestDeviceLocation(
  options?: PositionOptions,
): Promise<
  | { ok: true; latitude: number; longitude: number }
  | { ok: false; error: WeatherError }
> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve({
      ok: false,
      error: weatherError(
        'location_unavailable',
        'Location services are not available in this browser.',
      ),
    })
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          ok: true,
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          resolve({
            ok: false,
            error: weatherError(
              'permission_denied',
              'Location permission was denied. Choose a city instead.',
            ),
          })
          return
        }
        resolve({
          ok: false,
          error: weatherError(
            'location_unavailable',
            'Unable to determine your location. Choose a city instead.',
          ),
        })
      },
      {
        enableHighAccuracy: false,
        maximumAge: 5 * 60 * 1000,
        timeout: 12_000,
        ...options,
      },
    )
  })
}

/** Next N hourly slots starting at/after `from`. */
export function selectUpcomingHours(
  hourly: HourlyForecastItem[],
  count: number,
  from = new Date(),
): HourlyForecastItem[] {
  const fromMs = from.getTime()
  const upcoming = hourly.filter((item) => {
    const time = Date.parse(item.time)
    return Number.isFinite(time) && time >= fromMs - 60 * 60 * 1000
  })
  return upcoming.slice(0, count)
}
