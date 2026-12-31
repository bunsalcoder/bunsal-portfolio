import { publicUrl } from './publicUrl'

export type WallpaperKind = 'photo' | 'live'

export type PhotoWallpaperId =
  | 'photo-sky-dragon'
  | 'photo-sky-dragon-light'
  | 'photo-angkor'
  | 'photo-angkor-light'
  | 'photo-aurora'
  | 'photo-aurora-light'

export type LiveWallpaperId =
  | 'live-midnight-flow'
  | 'live-aurora-mist'
  | 'live-azure-dragon'
  | 'live-celestial-dragon'

export type WallpaperId = PhotoWallpaperId | LiveWallpaperId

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

/** Curated photographic wallpapers — local optimized JPEGs only. */
export const PHOTO_WALLPAPERS: WallpaperMeta[] = [
  {
    id: 'photo-sky-dragon',
    label: 'Sky Dragon — Night',
    description: 'A silver dragon coiling through moonlit clouds above snowy peaks.',
    kind: 'photo',
    src: publicUrl('/wallpapers/sky-dragon/sky-dragon-dark.webp'),
    thumbSrc: publicUrl('/wallpapers/sky-dragon/sky-dragon-dark-thumb.webp'),
  },
  {
    id: 'photo-sky-dragon-light',
    label: 'Sky Dragon — Day',
    description: 'A pearl-white dragon drifting through bright clouds above snowy peaks.',
    kind: 'photo',
    src: publicUrl('/wallpapers/sky-dragon/sky-dragon-light.webp'),
    thumbSrc: publicUrl('/wallpapers/sky-dragon/sky-dragon-light-thumb.webp'),
  },
  {
    id: 'photo-angkor',
    label: 'Angkor Dusk',
    description: 'Angkor Wat at blue hour with faint circuit lines — Phnom Penh to production.',
    kind: 'photo',
    src: publicUrl('/wallpapers/generated/angkor-dawn-dark.jpg'),
    thumbSrc: publicUrl('/wallpapers/generated/angkor-dawn-dark-thumb.jpg'),
  },
  {
    id: 'photo-angkor-light',
    label: 'Angkor Sunrise',
    description: 'Angkor Wat at sunrise in pale sky, lilac and gold.',
    kind: 'photo',
    src: publicUrl('/wallpapers/generated/angkor-dawn-light.jpg'),
    thumbSrc: publicUrl('/wallpapers/generated/angkor-dawn-light-thumb.jpg'),
  },
  {
    id: 'photo-aurora',
    label: 'Aurora Flow — Dark',
    description: 'Silky indigo, blue and magenta light ribbons on deep navy.',
    kind: 'photo',
    src: publicUrl('/wallpapers/generated/aurora-flow.jpg'),
    thumbSrc: publicUrl('/wallpapers/generated/aurora-flow-thumb.jpg'),
  },
  {
    id: 'photo-aurora-light',
    label: 'Aurora Flow — Light',
    description: 'Pastel sky, lilac and peach ribbons of soft light.',
    kind: 'photo',
    src: publicUrl('/wallpapers/generated/aurora-flow-light.jpg'),
    thumbSrc: publicUrl('/wallpapers/generated/aurora-flow-light-thumb.jpg'),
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

/** All selectable wallpapers (live, then photo). */
export const WALLPAPERS: WallpaperMeta[] = [
  ...LIVE_WALLPAPERS,
  ...PHOTO_WALLPAPERS,
]

/** Dark ↔ light couples. Theme toggle stays inside the active couple. */
export type LiveWallpaperPairId = 'sky-dragon' | 'angkor' | 'aurora' | 'flow' | 'dragon'

export type LiveWallpaperPair = {
  id: LiveWallpaperPairId
  label: string
  description: string
  dark: WallpaperId
  light: WallpaperId
}

export const LIVE_WALLPAPER_PAIRS: LiveWallpaperPair[] = [
  {
    id: 'sky-dragon',
    label: 'Sky Dragon',
    description: 'Dragon over snowy mountains',
    dark: 'photo-sky-dragon',
    light: 'photo-sky-dragon-light',
  },
  {
    id: 'angkor',
    label: 'Angkor',
    description: 'Angkor Wat with developer circuit lines',
    dark: 'photo-angkor',
    light: 'photo-angkor-light',
  },
  {
    id: 'aurora',
    label: 'Aurora',
    description: 'Silky flowing light ribbons',
    dark: 'photo-aurora',
    light: 'photo-aurora-light',
  },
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

/** Fresh-visit default couple — Sky Dragon. */
const DEFAULT_LIVE_PAIR: LiveWallpaperPair =
  LIVE_WALLPAPER_PAIRS.find((pair) => pair.id === 'sky-dragon') ??
  LIVE_WALLPAPER_PAIRS[0]

/** Default couple used when no live pair is active. */
export const LIVE_WALLPAPER_BY_THEME = {
  dark: DEFAULT_LIVE_PAIR.dark,
  light: DEFAULT_LIVE_PAIR.light,
} as const satisfies Record<'dark' | 'light', WallpaperId>

/** Fresh installations start on Celestial Dragon — Light. */
export const DEFAULT_WALLPAPER: WallpaperId = LIVE_WALLPAPER_BY_THEME.light

export const WALLPAPER_BY_ID = Object.fromEntries(
  WALLPAPERS.map((w) => [w.id, w]),
) as Record<WallpaperId, WallpaperMeta>

const WALLPAPER_IDS = new Set<string>(WALLPAPERS.map((w) => w.id))

const LIVE_PAIR_BY_WALLPAPER_ID = new Map<WallpaperId, LiveWallpaperPair>(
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
  return LIVE_PAIR_BY_WALLPAPER_ID.get(id) ?? null
}

/** Resolve the live wallpaper for a theme, keeping the active couple when possible. */
export function getLiveWallpaperForTheme(
  theme: 'dark' | 'light',
  currentId?: WallpaperId,
): WallpaperId {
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
