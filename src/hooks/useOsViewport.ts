import { useEffect, useState } from 'react'
import {
  isDesktopViewport,
  WINDOW_SIZE_RULES,
} from '../os/windowGeometry'

export type OsViewportMode = 'desktop' | 'mobile'

function readMode(): OsViewportMode {
  if (typeof window === 'undefined') return 'desktop'
  return isDesktopViewport(window.innerWidth) ? 'desktop' : 'mobile'
}

/**
 * Desktop (≥1024px) vs mobile presentation. Matches Tailwind `lg` /
 * `WINDOW_SIZE_RULES.desktopMinWidth`. SSR-safe default is desktop.
 */
export function useOsViewport(): OsViewportMode {
  const [mode, setMode] = useState<OsViewportMode>(readMode)

  useEffect(() => {
    const media = window.matchMedia(
      `(min-width: ${WINDOW_SIZE_RULES.desktopMinWidth}px)`,
    )
    const sync = () => setMode(media.matches ? 'desktop' : 'mobile')
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  return mode
}
