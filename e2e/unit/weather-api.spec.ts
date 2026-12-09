import { expect, test } from '@playwright/test'
import {
  weatherCategoryLabel,
  describeWeatherCode,
} from '../../src/os/weather/codes'
import { parseForecastResponse } from '../../src/services/weather'
import { convertTemperature, formatTemperature } from '../../src/os/weather/units'
import type { WeatherLocation } from '../../src/os/weather/types'
import { mockForecastPayload } from '../helpers/weather'

const LOCATION: WeatherLocation = {
  id: 'geo-1821306',
  name: 'Phnom Penh',
  country: 'Cambodia',
  admin1: 'Phnom Penh',
  latitude: 11.562,
  longitude: 104.916,
  source: 'manual',
}

test.describe('Weather API parsing (mocked fixtures)', () => {
  test('maps WMO codes to distinct readable conditions', () => {
    expect(weatherCategoryLabel(0)).toBe('Clear sky')
    expect(weatherCategoryLabel(1)).toBe('Mainly clear')
    expect(weatherCategoryLabel(2)).toBe('Partly cloudy')
    expect(weatherCategoryLabel(3)).toBe('Overcast')
    expect(weatherCategoryLabel(45)).toBe('Fog')
    expect(weatherCategoryLabel(51)).toBe('Drizzle')
    expect(weatherCategoryLabel(56)).toBe('Freezing drizzle')
    expect(weatherCategoryLabel(61)).toBe('Rain')
    expect(weatherCategoryLabel(66)).toBe('Freezing rain')
    expect(weatherCategoryLabel(71)).toBe('Snow')
    expect(weatherCategoryLabel(85)).toBe('Snow showers')
    expect(weatherCategoryLabel(80)).toBe('Rain showers')
    expect(weatherCategoryLabel(95)).toBe('Thunderstorms')
    expect(describeWeatherCode(96).label).toMatch(/Thunderstorm/i)
  })

  test('parses a valid Open-Meteo forecast payload', () => {
    const snapshot = parseForecastResponse(mockForecastPayload(), LOCATION)
    expect(snapshot).not.toBeNull()
    expect(snapshot?.current.temperature).toBe(31.2)
    expect(snapshot?.current.humidity).toBe(68)
    expect(snapshot?.hourly.length).toBeGreaterThan(0)
    expect(snapshot?.daily).toHaveLength(7)
    expect(snapshot?.daily[0]?.sunrise).toContain('T')
    expect(snapshot?.timezone).toBe('Asia/Phnom_Penh')
  })

  test('rejects incomplete forecast payloads', () => {
    expect(parseForecastResponse({}, LOCATION)).toBeNull()
    expect(
      parseForecastResponse(
        { timezone: 'UTC', current: { temperature_2m: 20 } },
        LOCATION,
      ),
    ).toBeNull()
    expect(parseForecastResponse(null, LOCATION)).toBeNull()
  })

  test('converts Celsius temperatures for Fahrenheit display', () => {
    expect(convertTemperature(0, 'fahrenheit')).toBe(32)
    expect(convertTemperature(100, 'fahrenheit')).toBe(212)
    expect(formatTemperature(31.2, 'celsius')).toBe('31°C')
    expect(formatTemperature(31.2, 'fahrenheit')).toBe('88°F')
  })
})
