import { useEffect, useState } from 'react'
import { useOsSettings } from '../os/OsSettingsContext'

const REDUCE_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function readSystemReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia(REDUCE_MOTION_QUERY).matches
}

/**
 * Combines the OS prefers-reduced-motion media query with BUNSAL OS
 * reduce-motion / window-animation settings.
 *
 * Uses matchMedia directly so the desktop shell does not pull `motion/react`
 * into the initial bundle (windows and App Switcher still use Motion).
 */
export function useOsReducedMotion() {
  const [system, setSystem] = useState(readSystemReducedMotion)
  const { desktop } = useOsSettings()

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const media = window.matchMedia(REDUCE_MOTION_QUERY)
    const sync = () => setSystem(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  return Boolean(system || desktop.reduceMotion || !desktop.windowAnimations)
}
