/**
 * Shared weather domain types for the desktop weather widget.
 * Coordinates are stored locally only for forecast requests.
 */

export type TemperatureUnit = 'celsius' | 'fahrenheit'

export type WeatherLocationSource = 'geolocation' | 'manual'

/** Selected place used for forecast requests. */
export type WeatherLocation = {
  /** Stable id from geocoding when available; synthetic for geolocation. */
  id: string
  name: string
  country: string
  admin1?: string
  /** Rounded latitude (~3 decimals) for forecast + privacy. */
  latitude: number
  /** Rounded longitude (~3 decimals) for forecast + privacy. */
  longitude: number
  source: WeatherLocationSource
}

export type WeatherCondition = {
  code: number
  label: string
}

export type CurrentWeather = {
  temperature: number
  apparentTemperature: number
  humidity: number
  precipitation: number
  weatherCode: number
  windSpeed: number
  windDirection: number
  time: string
  isDay: boolean
}

export type HourlyForecastItem = {
  time: string
  temperature: number
  weatherCode: number
  precipitationProbability: number
}

export type DailyForecastItem = {
  date: string
  weatherCode: number
  temperatureMax: number
  temperatureMin: number
  sunrise: string
  sunset: string
}

/** Normalized snapshot from a successful Open-Meteo forecast response. */
export type WeatherSnapshot = {
  location: WeatherLocation
  timezone: string
  current: CurrentWeather
  hourly: HourlyForecastItem[]
  daily: DailyForecastItem[]
  /** ISO timestamp when this snapshot was fetched. */
  fetchedAt: string
}

export type WeatherCache = {
  snapshot: WeatherSnapshot
}

export type WeatherErrorCode =
  | 'permission_denied'
  | 'location_unavailable'
  | 'city_not_found'
  | 'network'
  | 'api_unavailable'
  | 'invalid_response'
  | 'unknown'

export type WeatherError = {
  code: WeatherErrorCode
  message: string
}

export type GeocodingResult = {
  id: number
  name: string
  latitude: number
  longitude: number
  country: string
  countryCode: string
  admin1?: string
  timezone?: string
}
