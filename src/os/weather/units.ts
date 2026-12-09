import type { TemperatureUnit } from './types'

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32
}

/** Convert a Celsius temperature for display in the preferred unit. */
export function convertTemperature(
  celsius: number,
  unit: TemperatureUnit,
): number {
  return unit === 'fahrenheit' ? celsiusToFahrenheit(celsius) : celsius
}

export function temperatureUnitSymbol(unit: TemperatureUnit): string {
  return unit === 'fahrenheit' ? '°F' : '°C'
}

export function formatTemperature(
  celsius: number,
  unit: TemperatureUnit,
  options?: { digits?: number; withUnit?: boolean },
): string {
  const digits = options?.digits ?? 0
  const withUnit = options?.withUnit ?? true
  const value = convertTemperature(celsius, unit)
  const rounded =
    digits === 0 ? Math.round(value) : Number(value.toFixed(digits))
  if (!withUnit) return `${rounded}°`
  return `${rounded}${temperatureUnitSymbol(unit)}`
}

export function formatWindSpeedKmh(kmh: number): string {
  return `${Math.round(kmh)} km/h`
}

export function formatHumidity(percent: number): string {
  return `${Math.round(percent)}%`
}
