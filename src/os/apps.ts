import type { MacIconKind } from '../components/os/icons/MacDockIcon'
import type { AppId } from './types'
import {
  DEFAULT_PREFERRED_SIZE,
  type PreferredWindowSize,
} from './windowGeometry'

/**
 * Application registry — `macIcon` is the single source of truth for app
 * identity across Dock, shortcuts, Launchpad, mobile home, Spotlight, and
 * window chrome. Interface symbols stay on UiIcon / Font Awesome.
 */
export type AppMeta = {
  id: AppId
  title: string
  shortLabel: string
  macIcon: MacIconKind
  defaultOpen?: boolean
  /** Preferred desktop frame — always clamped by shared window rules. */
  preferredSize: PreferredWindowSize
}

export const APPS: AppMeta[] = [
  {
    id: 'projects',
    title: 'Projects',
    shortLabel: 'Projects',
    macIcon: 'code',
    preferredSize: DEFAULT_PREFERRED_SIZE,
  },
  {
    id: 'about',
    title: 'About Me',
    shortLabel: 'About',
    macIcon: 'contacts',
    preferredSize: DEFAULT_PREFERRED_SIZE,
  },
  {
    id: 'experience',
    title: 'Experience',
    shortLabel: 'Experience',
    macIcon: 'briefcase',
    preferredSize: DEFAULT_PREFERRED_SIZE,
  },
  {
    id: 'skills',
    title: 'Tech Stack',
    shortLabel: 'Stack',
    macIcon: 'layers',
    preferredSize: DEFAULT_PREFERRED_SIZE,
  },
  {
    id: 'resume',
    title: 'Resume',
    shortLabel: 'Resume',
    macIcon: 'notes',
    preferredSize: {
      width: 1100,
      height: 760,
      minWidth: 760,
      minHeight: 520,
    },
  },
  {
    id: 'contact',
    title: 'Contact',
    shortLabel: 'Contact',
    macIcon: 'mail',
    preferredSize: {
      width: 1000,
      height: 640,
      minWidth: 700,
      minHeight: 500,
    },
  },
  {
    id: 'appearance',
    title: 'System Settings',
    shortLabel: 'Settings',
    macIcon: 'settings',
    preferredSize: {
      width: 1050,
      height: 720,
      minWidth: 720,
      minHeight: 500,
    },
  },
]

export const APP_BY_ID = Object.fromEntries(APPS.map((a) => [a.id, a])) as Record<
  AppId,
  AppMeta
>

export const SIDE_NAV_ORDER: AppId[] = [
  'about',
  'projects',
  'experience',
  'skills',
  'resume',
  'contact',
  'appearance',
]

/**
 * Full portfolio app set (home grids, library peers).
 * Desktop rail uses a curated subset to avoid mirroring the Dock.
 */
export const PORTFOLIO_APPS = [
  'about',
  'projects',
  'experience',
  'skills',
  'resume',
  'contact',
] as const satisfies readonly AppId[]

/**
 * Desktop shortcut rail — primary recruiter entry points only.
 * Experience / Tech Stack remain on the Dock + Launchpad.
 */
export const DESKTOP_SHORTCUTS = [
  'about',
  'projects',
  'resume',
  'contact',
] as const satisfies readonly AppId[]

export type DesktopShortcutId = (typeof DESKTOP_SHORTCUTS)[number]

export const DESKTOP_SHORTCUT_LABELS: Record<DesktopShortcutId, string> = {
  about: 'About Me',
  projects: 'Projects',
  resume: 'Resume',
  contact: 'Contact',
}

export type DockItem = {
  id: string
  label: string
  macIcon: MacIconKind
  appId?: AppId
}

export const DOCK_ITEMS: DockItem[] = [
  { id: 'contacts', label: 'About Me', macIcon: 'contacts', appId: 'about' },
  { id: 'projects', label: 'Projects', macIcon: 'code', appId: 'projects' },
  { id: 'work', label: 'Experience', macIcon: 'briefcase', appId: 'experience' },
  { id: 'stack', label: 'Tech Stack', macIcon: 'layers', appId: 'skills' },
  { id: 'notes', label: 'Resume', macIcon: 'notes', appId: 'resume' },
  { id: 'mail', label: 'Contact', macIcon: 'mail', appId: 'contact' },
  {
    id: 'settings',
    label: 'System Settings',
    macIcon: 'settings',
    appId: 'appearance',
  },
]
