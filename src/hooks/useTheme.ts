import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { THEME_BG } from '../os/designTokens'
import { EASE_THEME_REVEAL, MOTION, readDocumentReducedMotion } from '../os/motion'

const EASE_REVEAL_CSS = `cubic-bezier(${EASE_THEME_REVEAL.join(', ')})`

export type Theme = 'light' | 'dark'

export type ThemeOrigin = {
  x: number
  y: number
}

export type ThemeChangeSource =
  | ThemeOrigin
  | { clientX: number; clientY: number }
  | MouseEvent<HTMLElement>

export type ThemeApplyOptions = {
  origin?: ThemeChangeSource
  animate?: boolean
}

/** Matches --duration-theme-reveal. */
export const THEME_MS = MOTION.themeReveal

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'

  const stored = localStorage.getItem('theme')
  if (stored === 'light' || stored === 'dark') return stored

  // Fresh visit — match product default (Celestial Dragon Light).
  return 'light'
}

function prefersReducedMotion() {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    readDocumentReducedMotion()
  )
}

function applyThemeToDom(next: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', next === 'dark')
  localStorage.setItem('theme', next)

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', THEME_BG[next])
  }
}

function supportsViewTransitions() {
  return typeof document.startViewTransition === 'function'
}

export function originFromSource(source?: ThemeChangeSource): ThemeOrigin {
  if (source && 'clientX' in source && (source.clientX || source.clientY)) {
    return { x: source.clientX, y: source.clientY }
  }
  if (source && 'x' in source) {
    return { x: source.x, y: source.y }
  }
  return {
    x: Math.max(window.innerWidth - 56, 24),
    y: 28,
  }
}

function revealRadius(x: number, y: number) {
  return Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)
  const themeRef = useRef(theme)
  const locked = useRef(false)
  const unlockTimer = useRef<number | null>(null)
  const activeTransition = useRef<ViewTransition | null>(null)

  const unlock = useCallback(() => {
    locked.current = false
    const root = document.documentElement
    root.classList.remove('theme-transition', 'theme-revealing')
    if (unlockTimer.current !== null) {
      window.clearTimeout(unlockTimer.current)
      unlockTimer.current = null
    }
  }, [])

  const lockFor = useCallback(
    (ms: number) => {
      locked.current = true
      if (unlockTimer.current !== null) {
        window.clearTimeout(unlockTimer.current)
      }
      unlockTimer.current = window.setTimeout(unlock, ms)
    },
    [unlock],
  )

  const commitTheme = useCallback((next: Theme) => {
    applyThemeToDom(next)
    themeRef.current = next
    setThemeState(next)
  }, [])

  // Keep DOM + storage aligned with React state (incl. initial system preference).
  useEffect(() => {
    themeRef.current = theme
    applyThemeToDom(theme)
  }, [theme])

  const setTheme = useCallback(
    (next: Theme, options?: ThemeApplyOptions) => {
      if (next === themeRef.current) {
        applyThemeToDom(next)
        return
      }

      const root = document.documentElement
      const animate = options?.animate !== false && !prefersReducedMotion()
      const origin = originFromSource(options?.origin)
      const canReveal = animate && supportsViewTransitions()

      activeTransition.current?.skipTransition()
      activeTransition.current = null

      if (!canReveal) {
        if (animate) {
          root.classList.add('theme-transition')
          lockFor(THEME_MS + 40)
        }
        commitTheme(next)
        if (!animate) unlock()
        return
      }

      const { x, y } = origin
      const endRadius = revealRadius(x, y)

      root.classList.add('theme-revealing')
      lockFor(THEME_MS + 80)

      let applied = false
      const apply = () => {
        if (applied) return
        applied = true
        flushSync(() => {
          commitTheme(next)
        })
      }

      try {
        const transition = document.startViewTransition(() => {
          apply()
        })
        activeTransition.current = transition

        window.setTimeout(() => {
          if (!applied) {
            transition.skipTransition()
            apply()
          }
        }, 160)

        transition.ready
          .then(() => {
            root.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: THEME_MS,
                easing: EASE_REVEAL_CSS,
                pseudoElement: '::view-transition-new(root)',
              },
            )
          })
          .catch(() => {
            apply()
          })

        transition.finished.finally(() => {
          if (activeTransition.current === transition) {
            activeTransition.current = null
          }
          unlock()
        }).catch(() => {
          apply()
          unlock()
        })
      } catch {
        apply()
        unlock()
      }
    },
    [commitTheme, lockFor, unlock],
  )

  const toggleTheme = useCallback(
    (event?: MouseEvent<HTMLButtonElement>) => {
      if (locked.current) return
      const next: Theme = themeRef.current === 'light' ? 'dark' : 'light'
      setTheme(next, { origin: event })
    },
    [setTheme],
  )

  return { theme, setTheme, toggleTheme }
}
