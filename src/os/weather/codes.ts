/**
 * Open-Meteo WMO weather code → readable label + Font Awesome icon.
 * Mapping is separate from presentation so the widget stays thin.
 */

import {
  faCloud,
  faCloudBolt,
  faCloudMoon,
  faCloudRain,
  faCloudShowersHeavy,
  faCloudSun,
  faIcicles,
  faSmog,
  faSnowflake,
  faSun,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons'
import type { WeatherCondition } from './types'

type WeatherVisual = WeatherCondition & {
  icon: IconDefinition
  nightIcon?: IconDefinition
}

const CLEAR: WeatherVisual = {
  code: 0,
  label: 'Clear sky',
  icon: faSun,
  nightIcon: faCloudMoon,
}

const MAINLY_CLEAR: WeatherVisual = {
  code: 1,
  label: 'Mainly clear',
  icon: faCloudSun,
  nightIcon: faCloudMoon,
}

const PARTLY_CLOUDY: WeatherVisual = {
  code: 2,
  label: 'Partly cloudy',
  icon: faCloudSun,
  nightIcon: faCloudMoon,
}

const OVERCAST: WeatherVisual = {
  code: 3,
  label: 'Overcast',
  icon: faCloud,
}

const FOG: WeatherVisual = {
  code: 45,
  label: 'Fog',
  icon: faSmog,
}

const DRIZZLE: WeatherVisual = {
  code: 51,
  label: 'Drizzle',
  icon: faCloudRain,
}

const FREEZING_DRIZZLE: WeatherVisual = {
  code: 56,
  label: 'Freezing drizzle',
  icon: faIcicles,
}

const RAIN: WeatherVisual = {
  code: 61,
  label: 'Rain',
  icon: faCloudRain,
}

const FREEZING_RAIN: WeatherVisual = {
  code: 66,
  label: 'Freezing rain',
  icon: faIcicles,
}

const SNOW: WeatherVisual = {
  code: 71,
  label: 'Snow',
  icon: faSnowflake,
}

const SNOW_SHOWERS: WeatherVisual = {
  code: 85,
  label: 'Snow showers',
  icon: faSnowflake,
}

const RAIN_SHOWERS: WeatherVisual = {
  code: 80,
  label: 'Rain showers',
  icon: faCloudShowersHeavy,
}

const THUNDERSTORMS: WeatherVisual = {
  code: 95,
  label: 'Thunderstorms',
  icon: faCloudBolt,
}

/** Exact WMO codes reported by Open-Meteo. */
const BY_CODE: Record<number, WeatherVisual> = {
  0: CLEAR,
  1: MAINLY_CLEAR,
  2: PARTLY_CLOUDY,
  3: OVERCAST,
  45: FOG,
  48: { ...FOG, code: 48, label: 'Depositing rime fog' },
  51: { ...DRIZZLE, code: 51, label: 'Light drizzle' },
  53: { ...DRIZZLE, code: 53, label: 'Moderate drizzle' },
  55: { ...DRIZZLE, code: 55, label: 'Dense drizzle' },
  56: { ...FREEZING_DRIZZLE, code: 56, label: 'Light freezing drizzle' },
  57: { ...FREEZING_DRIZZLE, code: 57, label: 'Dense freezing drizzle' },
  61: { ...RAIN, code: 61, label: 'Slight rain' },
  63: { ...RAIN, code: 63, label: 'Moderate rain' },
  65: { ...RAIN, code: 65, label: 'Heavy rain' },
  66: { ...FREEZING_RAIN, code: 66, label: 'Light freezing rain' },
  67: { ...FREEZING_RAIN, code: 67, label: 'Heavy freezing rain' },
  71: { ...SNOW, code: 71, label: 'Slight snowfall' },
  73: { ...SNOW, code: 73, label: 'Moderate snowfall' },
  75: { ...SNOW, code: 75, label: 'Heavy snowfall' },
  77: { ...SNOW, code: 77, label: 'Snow grains' },
  80: { ...RAIN_SHOWERS, code: 80, label: 'Slight rain showers' },
  81: { ...RAIN_SHOWERS, code: 81, label: 'Moderate rain showers' },
  82: { ...RAIN_SHOWERS, code: 82, label: 'Violent rain showers' },
  85: { ...SNOW_SHOWERS, code: 85, label: 'Slight snow showers' },
  86: { ...SNOW_SHOWERS, code: 86, label: 'Heavy snow showers' },
  95: THUNDERSTORMS,
  96: { ...THUNDERSTORMS, code: 96, label: 'Thunderstorm with slight hail' },
  97: { ...THUNDERSTORMS, code: 97, label: 'Heavy thunderstorm' },
  99: { ...THUNDERSTORMS, code: 99, label: 'Thunderstorm with heavy hail' },
}

const UNKNOWN: WeatherVisual = {
  code: -1,
  label: 'Unknown conditions',
  icon: faCloud,
}

/** Readable condition for a WMO weather code. */
export function describeWeatherCode(code: number): WeatherCondition {
  const visual = BY_CODE[code] ?? UNKNOWN
  return { code: visual.code === -1 ? code : visual.code, label: visual.label }
}

/** Icon for a WMO weather code; night variants when `isDay` is false. */
export function weatherIconForCode(
  code: number,
  isDay = true,
): IconDefinition {
  const visual = BY_CODE[code] ?? UNKNOWN
  if (!isDay && visual.nightIcon) return visual.nightIcon
  return visual.icon
}

/** Category label used for compact widget copy (broader than exact WMO text). */
export function weatherCategoryLabel(code: number): string {
  if (code === 0) return CLEAR.label
  if (code === 1) return MAINLY_CLEAR.label
  if (code === 2) return PARTLY_CLOUDY.label
  if (code === 3) return OVERCAST.label
  if (code === 45 || code === 48) return FOG.label
  if (code === 51 || code === 53 || code === 55) return DRIZZLE.label
  if (code === 56 || code === 57) return FREEZING_DRIZZLE.label
  if (code === 61 || code === 63 || code === 65) return RAIN.label
  if (code === 66 || code === 67) return FREEZING_RAIN.label
  if (code === 71 || code === 73 || code === 75 || code === 77) return SNOW.label
  if (code === 85 || code === 86) return SNOW_SHOWERS.label
  if (code === 80 || code === 81 || code === 82) return RAIN_SHOWERS.label
  if (code === 95 || code === 96 || code === 97 || code === 99) {
    return THUNDERSTORMS.label
  }
  return describeWeatherCode(code).label
}
