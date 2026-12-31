/**
 * BUNSAL OS design token constants shared with JS (theme meta, accents).
 * Visual source of truth remains CSS variables in `src/index.css`.
 */

export const THEME_BG = {
  light: '#F3F5FA',
  dark: '#090E1B',
} as const

/** Official BUNSAL OS palette — keep in sync with `:root` / `.dark` in index.css */
export const PALETTE = {
  dark: {
    desktopBg: '#090E1B',
    surfacePrimary: '#10182A',
    surfaceSecondary: '#151F33',
    surfaceElevated: '#1C2940',
    textPrimary: '#F5F7FF',
    textSecondary: '#A5B0C5',
    textMuted: '#77849C',
    accentPrimary: '#4D8DFF',
    accentHover: '#3478F6',
    accentSecondary: '#9270F5',
    success: '#30C987',
    warning: '#F5B942',
    error: '#F06472',
    wallpaperCobalt: '#17366B',
    wallpaperViolet: '#302253',
  },
  light: {
    desktopBg: '#F3F5FA',
    desktopSecondary: '#E9EEF7',
    surfacePrimary: '#FFFFFF',
    surfaceSecondary: '#F7F9FD',
    surfaceElevated: '#FFFFFF',
    textPrimary: '#182238',
    textSecondary: '#68758B',
    textMuted: '#8994A7',
    accentPrimary: '#3478F6',
    accentHover: '#2467E8',
    accentSecondary: '#7956DB',
    success: '#159B70',
    warning: '#B87912',
    error: '#D94D60',
  },
} as const

/** Matches --duration-* */
export const MOTION = {
  fast: 150,
  normal: 200,
  smooth: 280,
  theme: 300,
  /** Circular light/dark reveal. */
  themeReveal: 1100,
} as const

/** Matches `--ease-out` — timed ease-out only (no spring physics). */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const

/** Softer curve so the theme wipe stays visible across the full reveal. */
export const EASE_THEME_REVEAL = [0.33, 0, 0.2, 1] as const

/** Dock magnification curve (desktop only). */
export const DOCK_MAG = {
  maxScale: 1.2,
  influence: 72,
  liftPx: 14,
} as const

/** Primary families for the shared CSS font roles and the OS signature. */
export const FONT_PAIRING = {
  sans: 'DM Sans',
  display: 'DM Sans',
  mono: 'DM Sans',
  signature: 'Caveat',
} as const

export const TYPE_SCALE = {
  hero: { size: '40px', weight: 700 },
  app: { size: '28px', weight: 650 },
  appSm: { size: '22px', weight: 650 },
  section: { size: '20px', weight: 600 },
  window: { size: '15px', weight: 600 },
  body: { size: '14px', weight: 400 },
  description: { size: '13px', weight: 400 },
  nav: { size: '13px', weight: 500 },
  menubar: { size: '12px', weight: 500 },
  label: { size: '11px', weight: 500 },
  badge: { size: '10px', weight: 600 },
} as const

export const SPACE_SCALE = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64] as const

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
  /** Shared application window corner radius (14–18px band). */
  window: 16,
} as const

/** Shared application window chrome metrics (px). Harmonized with menubar. */
export const WINDOW_CHROME = {
  titlebar: 44,
  control: 12,
  controlHit: 28,
  controlGap: 8,
} as const

/** Glass material recipes — selective chrome only */
export const GLASS = {
  light: 'rgba(255,255,255,0.68)',
  dark: 'rgba(16,24,42,0.72)',
  dockLight: 'rgba(255,255,255,0.58)',
  dockDark: 'rgba(16,24,42,0.62)',
  widgetLight: 'rgba(255,255,255,0.84)',
  widgetDark: 'rgba(16,24,42,0.82)',
  blurPx: 20,
  widgetBlurPx: 22,
} as const

/**
 * Interface symbol sizes (SF-inspired UI chrome).
 * Prefer these over ad-hoc `text-[Npx]` on shell icons.
 */
export const ICON_UI = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
} as const

export type IconUiSize = keyof typeof ICON_UI

/**
 * Application icon sizes (rounded-square MacDockIcon).
 * Dock magnification still scales from the user's dockIconSize base.
 */
export const ICON_APP = {
  /** Window title bar / compact chrome */
  inline: 18,
  /** Title-adjacent / switcher chips */
  title: 20,
  /** Spotlight / lists */
  list: 28,
  /** Compact grids / recent rows */
  gridSm: 36,
  /** Default dock */
  dock: 48,
  /** Mobile home / library */
  home: 56,
  /** Large desktop shortcuts */
  desktopLg: 60,
} as const

export type IconAppSize = keyof typeof ICON_APP

/** Mobile shell metrics shared with CSS `--mobile-*`. */
export const MOBILE_SHELL = {
  homeIcon: ICON_APP.home,
  dockIcon: ICON_APP.dock - 4,
  glyphRem: 3.5,
  dockHitRem: 3.15,
  dockBarHeightRem: 4.1,
  touchMinPx: 44,
} as const

/** Desktop shortcut size → pixel map (Settings “Desktop Icons”). */
export const DESKTOP_SHORTCUT_ICON_PX = {
  sm: 44,
  md: 52,
  lg: ICON_APP.desktopLg,
} as const
