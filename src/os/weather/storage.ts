/**
 * Weather location + forecast cache persistence.
 * Uses a dedicated `os-weather` key (same localStorage pattern as
 * notifications/controls) so desktop prefs stay UI-only.
 */

import type {
  CurrentWeather,
  DailyForecastItem,
  HourlyForecastItem,
  WeatherCache,
  WeatherLocation,
  WeatherSnapshot,
} from './types'

export const WEATHER_STORAGE_KEY = 'os-weather'

type StoredWeatherState = {
  location: WeatherLocation | null
  cache: WeatherCache | null
}

const EMPTY: StoredWeatherState = {
  location: null,
  cache: null,
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isWeatherLocation(value: unknown): value is WeatherLocation {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.country === 'string' &&
    isFiniteNumber(item.latitude) &&
    isFiniteNumber(item.longitude) &&
    (item.source === 'geolocation' || item.source === 'manual') &&
    (item.admin1 === undefined || typeof item.admin1 === 'string')
  )
}

function isCurrentWeather(value: unknown): value is CurrentWeather {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    isFiniteNumber(item.temperature) &&
    isFiniteNumber(item.apparentTemperature) &&
    isFiniteNumber(item.humidity) &&
    isFiniteNumber(item.precipitation) &&
    isFiniteNumber(item.weatherCode) &&
    isFiniteNumber(item.windSpeed) &&
    isFiniteNumber(item.windDirection) &&
    typeof item.time === 'string' &&
    typeof item.isDay === 'boolean'
  )
}

function isHourlyItem(value: unknown): value is HourlyForecastItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.time === 'string' &&
    isFiniteNumber(item.temperature) &&
    isFiniteNumber(item.weatherCode) &&
    isFiniteNumber(item.precipitationProbability)
  )
}

function isDailyItem(value: unknown): value is DailyForecastItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    typeof item.date === 'string' &&
    isFiniteNumber(item.weatherCode) &&
    isFiniteNumber(item.temperatureMax) &&
    isFiniteNumber(item.temperatureMin) &&
    typeof item.sunrise === 'string' &&
    typeof item.sunset === 'string'
  )
}

function isWeatherSnapshot(value: unknown): value is WeatherSnapshot {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return (
    isWeatherLocation(item.location) &&
    typeof item.timezone === 'string' &&
    isCurrentWeather(item.current) &&
    Array.isArray(item.hourly) &&
    item.hourly.every(isHourlyItem) &&
    Array.isArray(item.daily) &&
    item.daily.every(isDailyItem) &&
    typeof item.fetchedAt === 'string'
  )
}

function isWeatherCache(value: unknown): value is WeatherCache {
  if (!value || typeof value !== 'object') return false
  const item = value as Record<string, unknown>
  return isWeatherSnapshot(item.snapshot)
}

export function readWeatherState(): StoredWeatherState {
  try {
    const raw = localStorage.getItem(WEATHER_STORAGE_KEY)
    if (!raw) return { ...EMPTY }
    const parsed = JSON.parse(raw) as Partial<StoredWeatherState>
    return {
      location: isWeatherLocation(parsed.location) ? parsed.location : null,
      cache: isWeatherCache(parsed.cache) ? parsed.cache : null,
    }
  } catch {
    return { ...EMPTY }
  }
}

export function writeWeatherState(state: StoredWeatherState) {
  localStorage.setItem(WEATHER_STORAGE_KEY, JSON.stringify(state))
}

export function writeWeatherLocation(location: WeatherLocation | null) {
  const current = readWeatherState()
  writeWeatherState({
    location,
    cache:
      location &&
      current.cache &&
      current.cache.snapshot.location.id === location.id
        ? current.cache
        : null,
  })
}

export function writeWeatherCache(cache: WeatherCache | null) {
  const current = readWeatherState()
  writeWeatherState({
    location: current.location,
    cache,
  })
}

/** Round coordinates to ~3 decimals (~100 m) before persistence / requests. */
export function roundCoordinate(value: number): number {
  return Math.round(value * 1000) / 1000
}
