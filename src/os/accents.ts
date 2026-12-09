import type { AccentId } from './types'

export type AccentDefinition = {
  label: string
  hex: string
  hover: string
  soft: string
  /** Optional light-theme overrides for accents that differ by palette. */
  light?: {
    hex: string
    hover: string
    soft: string
  }
}

export const ACCENTS: Record<AccentId, AccentDefinition> = {
  blue: {
    label: 'Blue',
    hex: '#4D8DFF',
    hover: '#3478F6',
    soft: 'rgba(77, 141, 255, 0.22)',
    light: {
      hex: '#3478F6',
      hover: '#2467E8',
      soft: 'rgba(52, 120, 246, 0.14)',
    },
  },
  violet: {
    label: 'Violet',
    hex: '#9270F5',
    hover: '#7956DB',
    soft: 'rgba(146, 112, 245, 0.22)',
    light: {
      hex: '#7956DB',
      hover: '#6845C9',
      soft: 'rgba(121, 86, 219, 0.14)',
    },
  },
  cyan: {
    label: 'Cyan',
    hex: '#2EB7FB',
    hover: '#1A9FE0',
    soft: 'rgba(46, 183, 251, 0.22)',
  },
  pink: {
    label: 'Pink',
    hex: '#FF5FA2',
    hover: '#E84B8C',
    soft: 'rgba(255, 95, 162, 0.22)',
  },
  orange: {
    label: 'Orange',
    hex: '#FF9F0A',
    hover: '#E08A00',
    soft: 'rgba(255, 159, 10, 0.22)',
  },
  green: {
    label: 'Green',
    hex: '#30C987',
    hover: '#27B576',
    soft: 'rgba(48, 201, 135, 0.22)',
  },
}

export const DEFAULT_ACCENT: AccentId = 'blue'

export function applyAccent(
  id: AccentId,
  theme: 'light' | 'dark' = document.documentElement.classList.contains('dark')
    ? 'dark'
    : 'light',
) {
  const accent = ACCENTS[id]
  const resolved =
    theme === 'light' && accent.light
      ? {
          hex: accent.light.hex,
          hover: accent.light.hover,
          soft: accent.light.soft,
        }
      : {
          hex: accent.hex,
          hover: accent.hover,
          soft: accent.soft,
        }

  const root = document.documentElement
  root.style.setProperty('--accent', resolved.hex)
  root.style.setProperty('--accent-primary', resolved.hex)
  root.style.setProperty('--accent-hover', resolved.hover)
  root.style.setProperty('--accent-soft', resolved.soft)
  root.style.setProperty('--accent-muted', resolved.soft)
  root.style.setProperty('--status', resolved.hex)
  root.style.setProperty('--glow', resolved.soft)
  root.dataset.accent = id
}
