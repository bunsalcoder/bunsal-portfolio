import { publicUrl } from './publicUrl'

export type WallpaperKind = 'css' | 'photo' | 'live'

export type CssWallpaperId = 'midnight' | 'cobalt' | 'violet' | 'horizon'

export type PhotoWallpaperId =
  | 'photo-abyss'
  | 'photo-charcoal'
  | 'photo-violet'
  | 'photo-horizon'

export type LiveWallpaperId =
  | 'live-midnight-flow'
  | 'live-aurora-mist'
  | 'live-azure-dragon'
  | 'live-celestial-dragon'

export type WallpaperId = CssWallpaperId | PhotoWallpaperId | LiveWallpaperId

export type WallpaperMeta = {
  id: WallpaperId
  label: string
  description: string
  kind: WallpaperKind
  /** Full-bleed local asset for photo wallpapers. */
  src?: string
  /** Compact local preview used in Settings. */
  thumbSrc?: string
  /** Live wallpaper video sources + poster. */
  webmSrc?: string
  mp4Src?: string
  posterSrc?: string
}

/** Official abstract premium wallpapers — CSS atmospheres. */
export const CSS_WALLPAPERS: WallpaperMeta[] = [
  {
    id: 'midnight',
    label: 'Midnight',
    description: 'Navy foundation with restrained cobalt depth.',
    kind: 'css',
  },
  {
    id: 'cobalt',
    label: 'Cobalt',
    description: 'Cooler atmosphere with stronger blue presence.',
    kind: 'css',
  },
  {
    id: 'violet',
    label: 'Violet Dusk',
    description: 'Soft violet atmosphere over midnight navy.',
    kind: 'css',
  },
  {
    id: 'horizon',
    label: 'Horizon',
    description: 'Balanced low horizon glow for lighter desks.',
    kind: 'css',
  },
]

/** Curated photographic wallpapers — local optimized JPEGs only. */
export const PHOTO_WALLPAPERS: WallpaperMeta[] = [
  {
    id: 'photo-abyss',
    label: 'Abyss Navy',
    description: 'Deep navy mist with a soft upper light bloom.',
    kind: 'photo',
    src: publicUrl('/wallpapers/abyss-navy.jpg'),
    thumbSrc: publicUrl('/wallpapers/abyss-navy-thumb.jpg'),
  },
  {
    id: 'photo-charcoal',
    label: 'Charcoal Beam',
    description: 'Charcoal depth with a muted cobalt light shaft.',
    kind: 'photo',
    src: publicUrl('/wallpapers/charcoal-cobalt.jpg'),
    thumbSrc: publicUrl('/wallpapers/charcoal-cobalt-thumb.jpg'),
  },
  {
    id: 'photo-violet',
    label: 'Violet Veil',
    description: 'Quiet violet dusk haze over midnight navy.',
    kind: 'photo',
    src: publicUrl('/wallpapers/violet-dusk.jpg'),
    thumbSrc: publicUrl('/wallpapers/violet-dusk-thumb.jpg'),
  },
  {
    id: 'photo-horizon',
    label: 'Horizon Mist',
    description: 'Low cobalt horizon glow with generous calm space.',
    kind: 'photo',
    src: publicUrl('/wallpapers/horizon-mist.jpg'),
    thumbSrc: publicUrl('/wallpapers/horizon-mist-thumb.jpg'),
  },
]

/** Premium animated wallpapers — local WebM + MP4 with poster fallback. */
export const LIVE_WALLPAPERS: WallpaperMeta[] = [
  {
    id: 'live-midnight-flow',
    label: 'Midnight Flow',
    description:
      'Dark-mode live wallpaper — deep midnight silk with soft cobalt and violet light.',
    kind: 'live',
    webmSrc: publicUrl('/wallpapers/live/midnight-flow.webm'),
    mp4Src: publicUrl('/wallpapers/live/midnight-flow.mp4'),
    posterSrc: publicUrl('/wallpapers/live/midnight-flow.jpg'),
    thumbSrc: publicUrl('/wallpapers/live/midnight-flow-thumb.jpg'),
  },
  {
    id: 'live-aurora-mist',
    label: 'Aurora Mist',
    description:
      'Light-mode live wallpaper — bright silver, pale blue, and lavender atmosphere.',
    kind: 'live',
    webmSrc: publicUrl('/wallpapers/live/aurora-mist.webm'),
    mp4Src: publicUrl('/wallpapers/live/aurora-mist.mp4'),
    posterSrc: publicUrl('/wallpapers/live/aurora-mist.jpg'),
    thumbSrc: publicUrl('/wallpapers/live/aurora-mist-thumb.jpg'),
  },
  {
    id: 'live-azure-dragon',
    label: 'Azure Dragon',
    description:
      'Dark-mode live wallpaper — centered serpentine azure dragon through midnight sapphire mist.',
    kind: 'live',
    webmSrc: publicUrl('/wallpapers/live/azure-dragon.webm'),
    mp4Src: publicUrl('/wallpapers/live/azure-dragon.mp4'),
    posterSrc: publicUrl('/wallpapers/live/azure-dragon.jpg'),
    thumbSrc: publicUrl('/wallpapers/live/azure-dragon-thumb.jpg'),
  },
  {
    id: 'live-celestial-dragon',
    label: 'Celestial Dragon',
    description:
      'Light-mode live wallpaper — centered serpentine celestial dragon in soft volumetric pearl clouds.',
    kind: 'live',
    webmSrc: publicUrl('/wallpapers/live/celestial-dragon.webm'),
    mp4Src: publicUrl('/wallpapers/live/celestial-dragon.mp4'),
    posterSrc: publicUrl('/wallpapers/live/celestial-dragon.jpg'),
    thumbSrc: publicUrl('/wallpapers/live/celestial-dragon-thumb.jpg'),
  },
]

/** All selectable wallpapers (live, CSS, then photo). */
export const WALLPAPERS: WallpaperMeta[] = [
  ...LIVE_WALLPAPERS,
  ...CSS_WALLPAPERS,
  ...PHOTO_WALLPAPERS,
]

/** Dark ↔ light couples. Theme toggle stays inside the active couple. */
export type LiveWallpaperPairId = 'flow' | 'dragon'

export type LiveWallpaperPair = {
  id: LiveWallpaperPairId
  label: string
  description: string
  dark: LiveWallpaperId
  light: LiveWallpaperId
}

export const LIVE_WALLPAPER_PAIRS: LiveWallpaperPair[] = [
  {
    id: 'flow',
    label: 'Flow',
    description: 'Abstract silk atmosphere',
    dark: 'live-midnight-flow',
    light: 'live-aurora-mist',
  },
  {
    id: 'dragon',
    label: 'Dragon',
    description: 'Eastern Chinese serpentine cloud dragons',
    dark: 'live-azure-dragon',
    light: 'live-celestial-dragon',
  },
]

/** Fresh-visit default couple — Celestial / Azure Dragon. */
const DEFAULT_LIVE_PAIR: LiveWallpaperPair =
  LIVE_WALLPAPER_PAIRS.find((pair) => pair.id === 'dragon') ??
  LIVE_WALLPAPER_PAIRS[0]

/** Default couple used when no live pair is active. */
export const LIVE_WALLPAPER_BY_THEME = {
  dark: DEFAULT_LIVE_PAIR.dark,
  light: DEFAULT_LIVE_PAIR.light,
} as const satisfies Record<'dark' | 'light', LiveWallpaperId>

/** Fresh installations start on Celestial Dragon — Light. */
export const DEFAULT_WALLPAPER: WallpaperId = LIVE_WALLPAPER_BY_THEME.light

export const WALLPAPER_BY_ID = Object.fromEntries(
  WALLPAPERS.map((w) => [w.id, w]),
) as Record<WallpaperId, WallpaperMeta>

const WALLPAPER_IDS = new Set<string>(WALLPAPERS.map((w) => w.id))

const LIVE_PAIR_BY_WALLPAPER_ID = new Map<LiveWallpaperId, LiveWallpaperPair>(
  LIVE_WALLPAPER_PAIRS.flatMap((pair) => [
    [pair.dark, pair],
    [pair.light, pair],
  ]),
)

export function isWallpaperId(value: unknown): value is WallpaperId {
  return typeof value === 'string' && WALLPAPER_IDS.has(value)
}

export function isPhotoWallpaperId(id: WallpaperId): id is PhotoWallpaperId {
  return WALLPAPER_BY_ID[id]?.kind === 'photo'
}

export function isLiveWallpaperId(id: WallpaperId): id is LiveWallpaperId {
  return WALLPAPER_BY_ID[id]?.kind === 'live'
}

export function getLiveWallpaperPair(
  id: WallpaperId,
): LiveWallpaperPair | null {
  if (!isLiveWallpaperId(id)) return null
  return LIVE_PAIR_BY_WALLPAPER_ID.get(id) ?? null
}

/** Resolve the live wallpaper for a theme, keeping the active couple when possible. */
export function getLiveWallpaperForTheme(
  theme: 'dark' | 'light',
  currentId?: WallpaperId,
): LiveWallpaperId {
  const pair = (currentId ? getLiveWallpaperPair(currentId) : null) ?? DEFAULT_LIVE_PAIR
  return pair[theme]
}

export function getThemeForLiveWallpaper(
  id: WallpaperId,
): 'dark' | 'light' | null {
  const pair = getLiveWallpaperPair(id)
  if (!pair) return null
  if (id === pair.dark) return 'dark'
  if (id === pair.light) return 'light'
  return null
}

export function getWallpaperMeta(id: WallpaperId): WallpaperMeta {
  return WALLPAPER_BY_ID[id] ?? WALLPAPER_BY_ID[DEFAULT_WALLPAPER]
}
