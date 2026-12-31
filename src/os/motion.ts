/**
 * Shared timed motion presets for BUNSAL OS.
 * Reuses MOTION / EASE_OUT from designTokens — ease-out only, no springs.
 */

import { EASE_OUT, EASE_THEME_REVEAL, MOTION } from './designTokens'

export { EASE_OUT, EASE_THEME_REVEAL, MOTION }

export type MotionSpeed = 'fast' | 'normal' | 'smooth' | 'theme' | 'themeReveal'

/** Timed ease-out transitions keyed by duration token. */
export const motionTransition = {
  instant: { duration: 0 } as const,
  fast: { duration: MOTION.fast / 1000, ease: EASE_OUT } as const,
  normal: { duration: MOTION.normal / 1000, ease: EASE_OUT } as const,
  smooth: { duration: MOTION.smooth / 1000, ease: EASE_OUT } as const,
  theme: { duration: MOTION.theme / 1000, ease: EASE_OUT } as const,
  themeReveal: { duration: MOTION.themeReveal / 1000, ease: EASE_THEME_REVEAL } as const,
}

/** Window open / close / minimize / restore. */
export const windowMotion = motionTransition.smooth

/** Overlay panel enter/exit (Spotlight, Launchpad, Mission Control, etc.). */
export const overlayMotion = motionTransition.normal

/** Backdrop fade for overlays. */
export const backdropMotion = motionTransition.fast

/**
 * Resolve a motion/react transition, collapsing to instant when reduced motion
 * is active (system PRM, OS Reduce motion, or Window animations off).
 */
export function osTransition(
  reduced: boolean,
  speed: MotionSpeed = 'normal',
) {
  return reduced ? motionTransition.instant : motionTransition[speed]
}

/**
 * Optional stagger delay (seconds). Returns 0 when reduced motion is on.
 */
export function osStaggerDelay(
  reduced: boolean,
  index: number,
  step = 0.04,
  maxIndex = 4,
) {
  if (reduced) return 0
  return Math.min(index, maxIndex) * step
}

/**
 * Read OS reduce-motion flag from the document (settings sync via
 * `data-reduce-motion`). Safe for hooks that must not import OsSettingsContext.
 */
export function readDocumentReducedMotion() {
  if (typeof document === 'undefined') return false
  return document.documentElement.dataset.reduceMotion === 'true'
}
