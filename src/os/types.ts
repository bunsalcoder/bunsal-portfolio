import type { WindowRect } from './windowGeometry'
import type { WallpaperId } from './wallpapers'
import type { TemperatureUnit } from './weather/types'
import type { WorldClockCity } from './worldClock/types'
import { getDefaultWorldClockCities } from './worldClock/cities'
import {
  DEFAULT_WIDGET_CENTER_ORDER,
  type WidgetCenterId,
} from './widgets/center'

export type { TemperatureUnit } from './weather/types'
export type { WorldClockCity } from './worldClock/types'
export type { WidgetCenterId } from './widgets/center'

export type AppId =
  | 'projects'
  | 'about'
  | 'experience'
  | 'skills'
  | 'resume'
  | 'contact'
  | 'appearance'

export type WindowState = {
  id: AppId
  open: boolean
  minimized: boolean
  maximized: boolean
  zIndex: number
  /** Current frame in the desktop window stage (ignored on mobile stacked layout). */
  rect: WindowRect
  /** Frame restored when leaving maximized mode. */
  restoreRect: WindowRect | null
  /**
   * Virtual desktop that owns this window.
   * One-window-per-AppId: the app lives on exactly one desktop at a time.
   */
  desktopId: string
}

export type AccentId = 'violet' | 'blue' | 'cyan' | 'pink' | 'orange' | 'green'

export type ThemePreference = 'light' | 'dark' | 'auto'

export type SettingsSectionId =
  | 'appearance'
  | 'wallpaper'
  | 'desktop'
  | 'dock'
  | 'windows'
  | 'widgets'
  | 'keyboard'
  | 'about'

/** Display brightness for the desktop wallpaper overlay (UI-only). */
export type OsControls = {
  brightness: number
}

/** Wallpaper brightness slider bounds (Control Center / widget). */
export const BRIGHTNESS = {
  default: 78,
  min: 10,
  max: 100,
} as const

export const DEFAULT_OS_CONTROLS: OsControls = {
  brightness: BRIGHTNESS.default,
}

export type DesktopIconSize = 'sm' | 'md' | 'lg'

export type DesktopPreferences = {
  wallpaperId: WallpaperId
  showDesktopShortcuts: boolean
  showWidgets: boolean
  showGreeting: boolean
  showProfileWidget: boolean
  showWeatherWidget: boolean
  /** Desktop weather widget temperature display unit. */
  weatherTemperatureUnit: TemperatureUnit
  showWorldClockWidget: boolean
  /** Ordered World Clock cities (IANA timezones); empty falls back to defaults on read. */
  worldClockCities: WorldClockCity[]
  showCalendarWidget: boolean
  showSystemMonitorWidget: boolean
  showFocusTimerWidget: boolean
  /** Order of information widgets inside Widget Center. */
  widgetOrder: WidgetCenterId[]
  dockVisible: boolean
  dockIconSize: number
  dockMagnification: boolean
  reduceMotion: boolean
  desktopIconSize: DesktopIconSize
  windowAnimations: boolean
}

export const DOCK_ICON_SIZE = {
  default: 48,
  min: 40,
  max: 60,
} as const

export const DEFAULT_DESKTOP_PREFERENCES: DesktopPreferences = {
  wallpaperId: 'photo-sky-dragon-light',
  showDesktopShortcuts: true,
  showWidgets: true,
  showGreeting: true,
  showProfileWidget: true,
  showWeatherWidget: true,
  weatherTemperatureUnit: 'celsius',
  showWorldClockWidget: true,
  worldClockCities: getDefaultWorldClockCities(),
  showCalendarWidget: true,
  showSystemMonitorWidget: true,
  showFocusTimerWidget: true,
  widgetOrder: [...DEFAULT_WIDGET_CENTER_ORDER],
  dockVisible: true,
  dockIconSize: DOCK_ICON_SIZE.default,
  dockMagnification: true,
  reduceMotion: false,
  desktopIconSize: 'md',
  windowAnimations: true,
}

export const OS_VERSION = '1.0.0'
