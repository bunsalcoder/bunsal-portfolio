import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { applyAccent, DEFAULT_ACCENT } from './accents'
import type {
  AccentId,
  DesktopIconSize,
  DesktopPreferences,
  OsControls,
  SettingsSectionId,
  ThemePreference,
} from './types'
import {
  BRIGHTNESS,
  DEFAULT_DESKTOP_PREFERENCES,
  DEFAULT_OS_CONTROLS,
  DOCK_ICON_SIZE,
} from './types'
import { resolveWorldClockCities } from './worldClock/cities'
import { sanitizeWidgetCenterOrder } from './widgets/center'
import {
  getLiveWallpaperForTheme,
  getLiveWallpaperPair,
  getThemeForLiveWallpaper,
  getWallpaperMeta,
  isWallpaperId,
  type WallpaperId,
} from './wallpapers'
import { useTheme, type Theme, type ThemeChangeSource } from '../hooks/useTheme'

type OsSettingsValue = {
  themePreference: ThemePreference
  setThemePreference: (pref: ThemePreference, origin?: ThemeChangeSource) => void
  accent: AccentId
  setAccent: (id: AccentId) => void
  controls: OsControls
  setControl: <K extends keyof OsControls>(key: K, value: OsControls[K]) => void
  desktop: DesktopPreferences
  setDesktop: <K extends keyof DesktopPreferences>(
    key: K,
    value: DesktopPreferences[K],
  ) => void
  setWallpaper: (id: WallpaperId) => void
  settingsSection: SettingsSectionId
  setSettingsSection: (section: SettingsSectionId) => void
  resolvedTheme: Theme
}

const OsSettingsContext = createContext<OsSettingsValue | null>(null)

const ACCENT_KEY = 'os-accent'
const THEME_PREF_KEY = 'os-theme-pref'
const DESKTOP_PREFS_KEY = 'os-desktop-prefs'
const CONTROLS_KEY = 'os-controls'

function readAccent(): AccentId {
  const stored = localStorage.getItem(ACCENT_KEY)
  if (
    stored === 'violet' ||
    stored === 'blue' ||
    stored === 'cyan' ||
    stored === 'pink' ||
    stored === 'orange' ||
    stored === 'green'
  ) {
    return stored
  }
  return DEFAULT_ACCENT
}

function readThemePref(): ThemePreference {
  const stored = localStorage.getItem(THEME_PREF_KEY)
  if (stored === 'light' || stored === 'dark' || stored === 'auto') return stored
  // Honor legacy `theme` key so existing installs are not remapped to light.
  const legacy = localStorage.getItem('theme')
  if (legacy === 'light' || legacy === 'dark') return legacy
  // Fresh visit — light pairs with Celestial Dragon default wallpaper.
  return 'light'
}

function clampDockIconSize(value: number) {
  return Math.min(
    DOCK_ICON_SIZE.max,
    Math.max(DOCK_ICON_SIZE.min, Math.round(value)),
  )
}

function isDesktopIconSize(value: unknown): value is DesktopIconSize {
  return value === 'sm' || value === 'md' || value === 'lg'
}

function isTemperatureUnit(
  value: unknown,
): value is DesktopPreferences['weatherTemperatureUnit'] {
  return value === 'celsius' || value === 'fahrenheit'
}

function cloneDefaultDesktopPreferences(): DesktopPreferences {
  return {
    ...DEFAULT_DESKTOP_PREFERENCES,
    worldClockCities: resolveWorldClockCities(undefined),
    widgetOrder: sanitizeWidgetCenterOrder(
      DEFAULT_DESKTOP_PREFERENCES.widgetOrder,
    ),
  }
}

/** Keep a stored live wallpaper on the wallpaper that matches the saved theme. */
function alignLiveWallpaper(prefs: DesktopPreferences): DesktopPreferences {
  const pair = getLiveWallpaperPair(prefs.wallpaperId)
  if (!pair) return prefs
  const next = pair[resolvePref(readThemePref())]
  if (next === prefs.wallpaperId) return prefs
  return { ...prefs, wallpaperId: next }
}

function readDesktopPreferences(): DesktopPreferences {
  try {
    const raw = localStorage.getItem(DESKTOP_PREFS_KEY)
    if (!raw) return cloneDefaultDesktopPreferences()
    const parsed = JSON.parse(raw) as Partial<DesktopPreferences>
    return {
      wallpaperId: isWallpaperId(parsed.wallpaperId)
        ? parsed.wallpaperId
        : DEFAULT_DESKTOP_PREFERENCES.wallpaperId,
      showDesktopShortcuts:
        typeof parsed.showDesktopShortcuts === 'boolean'
          ? parsed.showDesktopShortcuts
          : DEFAULT_DESKTOP_PREFERENCES.showDesktopShortcuts,
      showWidgets:
        typeof parsed.showWidgets === 'boolean'
          ? parsed.showWidgets
          : DEFAULT_DESKTOP_PREFERENCES.showWidgets,
      showGreeting:
        typeof parsed.showGreeting === 'boolean'
          ? parsed.showGreeting
          : DEFAULT_DESKTOP_PREFERENCES.showGreeting,
      showProfileWidget:
        typeof parsed.showProfileWidget === 'boolean'
          ? parsed.showProfileWidget
          : DEFAULT_DESKTOP_PREFERENCES.showProfileWidget,
      showWeatherWidget:
        typeof parsed.showWeatherWidget === 'boolean'
          ? parsed.showWeatherWidget
          : DEFAULT_DESKTOP_PREFERENCES.showWeatherWidget,
      weatherTemperatureUnit: isTemperatureUnit(parsed.weatherTemperatureUnit)
        ? parsed.weatherTemperatureUnit
        : DEFAULT_DESKTOP_PREFERENCES.weatherTemperatureUnit,
      showWorldClockWidget:
        typeof parsed.showWorldClockWidget === 'boolean'
          ? parsed.showWorldClockWidget
          : DEFAULT_DESKTOP_PREFERENCES.showWorldClockWidget,
      worldClockCities: resolveWorldClockCities(parsed.worldClockCities),
      showCalendarWidget:
        typeof parsed.showCalendarWidget === 'boolean'
          ? parsed.showCalendarWidget
          : DEFAULT_DESKTOP_PREFERENCES.showCalendarWidget,
      showSystemMonitorWidget:
        typeof parsed.showSystemMonitorWidget === 'boolean'
          ? parsed.showSystemMonitorWidget
          : DEFAULT_DESKTOP_PREFERENCES.showSystemMonitorWidget,
      showFocusTimerWidget:
        typeof parsed.showFocusTimerWidget === 'boolean'
          ? parsed.showFocusTimerWidget
          : DEFAULT_DESKTOP_PREFERENCES.showFocusTimerWidget,
      widgetOrder: sanitizeWidgetCenterOrder(parsed.widgetOrder),
      dockVisible:
        typeof parsed.dockVisible === 'boolean'
          ? parsed.dockVisible
          : DEFAULT_DESKTOP_PREFERENCES.dockVisible,
      dockIconSize:
        typeof parsed.dockIconSize === 'number'
          ? clampDockIconSize(parsed.dockIconSize)
          : DEFAULT_DESKTOP_PREFERENCES.dockIconSize,
      dockMagnification:
        typeof parsed.dockMagnification === 'boolean'
          ? parsed.dockMagnification
          : DEFAULT_DESKTOP_PREFERENCES.dockMagnification,
      reduceMotion:
        typeof parsed.reduceMotion === 'boolean'
          ? parsed.reduceMotion
          : DEFAULT_DESKTOP_PREFERENCES.reduceMotion,
      desktopIconSize: isDesktopIconSize(parsed.desktopIconSize)
        ? parsed.desktopIconSize
        : DEFAULT_DESKTOP_PREFERENCES.desktopIconSize,
      windowAnimations:
        typeof parsed.windowAnimations === 'boolean'
          ? parsed.windowAnimations
          : DEFAULT_DESKTOP_PREFERENCES.windowAnimations,
    }
  } catch {
    return cloneDefaultDesktopPreferences()
  }
}

function clampBrightness(value: number) {
  return Math.min(
    BRIGHTNESS.max,
    Math.max(BRIGHTNESS.min, Math.round(value)),
  )
}

function readControls(): OsControls {
  try {
    const raw = localStorage.getItem(CONTROLS_KEY)
    if (!raw) return { ...DEFAULT_OS_CONTROLS }
    const parsed = JSON.parse(raw) as Partial<OsControls>
    return {
      brightness:
        typeof parsed.brightness === 'number'
          ? clampBrightness(parsed.brightness)
          : DEFAULT_OS_CONTROLS.brightness,
    }
  } catch {
    return { ...DEFAULT_OS_CONTROLS }
  }
}

function resolvePref(pref: ThemePreference): Theme {
  if (pref === 'auto') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
  }
  return pref
}

export function OsSettingsProvider({ children }: { children: ReactNode }) {
  const { theme, setTheme } = useTheme()
  const [themePreference, setThemePreferenceState] =
    useState<ThemePreference>(readThemePref)
  const [accent, setAccentState] = useState<AccentId>(readAccent)
  const [controls, setControls] = useState<OsControls>(readControls)
  const [desktop, setDesktopState] = useState<DesktopPreferences>(() =>
    alignLiveWallpaper(readDesktopPreferences()),
  )
  const [settingsSection, setSettingsSection] =
    useState<SettingsSectionId>('appearance')

  useEffect(() => {
    applyAccent(accent, theme)
  }, [accent, theme])

  const themeBooted = useRef(false)
  useEffect(() => {
    if (themeBooted.current) return
    themeBooted.current = true
    const resolved = resolvePref(themePreference)
    if (resolved !== theme) setTheme(resolved, { animate: false })
  }, [theme, themePreference, setTheme])

  useEffect(() => {
    if (themePreference !== 'auto') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setTheme(mq.matches ? 'dark' : 'light')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [themePreference, setTheme])

  // Theme changes drive the active live wallpaper couple (Flow, Dragon, …).
  // Wait until the resolved theme matches the preference so a one-frame
  // system-theme mismatch cannot fetch the other couple's video.
  // CSS and photo selections are left alone.
  useEffect(() => {
    const resolved = resolvePref(themePreference)
    if (theme !== resolved) return

    setDesktopState((prev) => {
      if (!getLiveWallpaperPair(prev.wallpaperId)) return prev
      const nextWallpaper = getLiveWallpaperForTheme(resolved, prev.wallpaperId)
      return prev.wallpaperId === nextWallpaper
        ? prev
        : { ...prev, wallpaperId: nextWallpaper }
    })
  }, [theme, themePreference])

  useEffect(() => {
    localStorage.setItem(DESKTOP_PREFS_KEY, JSON.stringify(desktop))
    document.documentElement.dataset.wallpaper = desktop.wallpaperId
    document.documentElement.dataset.wallpaperKind = getWallpaperMeta(
      desktop.wallpaperId,
    ).kind
    // Mirror useOsReducedMotion settings half (system PRM stays in CSS/media).
    document.documentElement.dataset.reduceMotion =
      desktop.reduceMotion || !desktop.windowAnimations ? 'true' : 'false'
    document.documentElement.style.setProperty(
      '--dock-icon-size',
      `${desktop.dockIconSize}px`,
    )
  }, [desktop])

  useEffect(() => {
    localStorage.setItem(CONTROLS_KEY, JSON.stringify(controls))
  }, [controls])

  const setThemePreference = useCallback(
    (pref: ThemePreference, origin?: ThemeChangeSource) => {
      localStorage.setItem(THEME_PREF_KEY, pref)
      const resolved = resolvePref(pref)
      setTheme(resolved, { origin })
      setThemePreferenceState(pref)
    },
    [setTheme],
  )

  const setAccent = useCallback((id: AccentId) => {
    localStorage.setItem(ACCENT_KEY, id)
    setAccentState(id)
  }, [])

  const setControl = useCallback(
    <K extends keyof OsControls>(key: K, value: OsControls[K]) => {
      setControls((prev) => {
        const nextValue =
          key === 'brightness' && typeof value === 'number'
            ? (clampBrightness(value) as OsControls[K])
            : value
        return { ...prev, [key]: nextValue }
      })
    },
    [],
  )

  const setDesktop = useCallback(
    <K extends keyof DesktopPreferences>(
      key: K,
      value: DesktopPreferences[K],
    ) => {
      setDesktopState((prev) => {
        let nextValue = value
        if (key === 'dockIconSize' && typeof value === 'number') {
          nextValue = clampDockIconSize(value) as DesktopPreferences[K]
        } else if (key === 'widgetOrder') {
          nextValue = sanitizeWidgetCenterOrder(
            value,
          ) as DesktopPreferences[K]
        }
        return { ...prev, [key]: nextValue }
      })
    },
    [],
  )

  const setWallpaper = useCallback(
    (id: WallpaperId) => {
      setDesktopState((prev) => ({ ...prev, wallpaperId: id }))
      const pairedTheme = getThemeForLiveWallpaper(id)
      if (pairedTheme) {
        localStorage.setItem(THEME_PREF_KEY, pairedTheme)
        setThemePreferenceState(pairedTheme)
        setTheme(pairedTheme)
      }
    },
    [setTheme],
  )

  const value = useMemo(
    () => ({
      themePreference,
      setThemePreference,
      accent,
      setAccent,
      controls,
      setControl,
      desktop,
      setDesktop,
      setWallpaper,
      settingsSection,
      setSettingsSection,
      resolvedTheme: theme,
    }),
    [
      themePreference,
      setThemePreference,
      accent,
      setAccent,
      controls,
      setControl,
      desktop,
      setDesktop,
      setWallpaper,
      settingsSection,
      theme,
    ],
  )

  return (
    <OsSettingsContext.Provider value={value}>{children}</OsSettingsContext.Provider>
  )
}

export function useOsSettings() {
  const ctx = useContext(OsSettingsContext)
  if (!ctx) {
    throw new Error('useOsSettings must be used within OsSettingsProvider')
  }
  return ctx
}
