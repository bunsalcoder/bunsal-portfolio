import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import {
  faBriefcase,
  faEnvelope,
  faFolderOpen,
  faGear,
  faLayerGroup,
  faFileLines,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import type { MacIconKind } from '../components/os/icons/MacDockIcon'
import type { AppId } from './types'
import {
  DEFAULT_PREFERRED_SIZE,
  type PreferredWindowSize,
} from './windowGeometry'

export type AppMeta = {
  id: AppId
  title: string
  shortLabel: string
  icon: IconDefinition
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
    icon: faFolderOpen,
    macIcon: 'finder',
    preferredSize: DEFAULT_PREFERRED_SIZE,
  },
  {
    id: 'about',
    title: 'About Me',
    shortLabel: 'About',
    icon: faUser,
    macIcon: 'contacts',
    preferredSize: DEFAULT_PREFERRED_SIZE,
  },
  {
    id: 'experience',
    title: 'Experience',
    shortLabel: 'Experience',
    icon: faBriefcase,
    macIcon: 'briefcase',
    preferredSize: DEFAULT_PREFERRED_SIZE,
  },
  {
    id: 'skills',
    title: 'Tech Stack',
    shortLabel: 'Stack',
    icon: faLayerGroup,
    macIcon: 'layers',
    preferredSize: DEFAULT_PREFERRED_SIZE,
  },
  {
    id: 'resume',
    title: 'Resume',
    shortLabel: 'Resume',
    icon: faFileLines,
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
    icon: faEnvelope,
    macIcon: 'mail',
    preferredSize: {
      width: 1000,
      height: 700,
      minWidth: 700,
      minHeight: 500,
    },
  },
  {
    id: 'appearance',
    title: 'System Settings',
    shortLabel: 'Settings',
    icon: faGear,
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

/** Desktop icon grid — portfolio apps only (no settings). */
export const DESKTOP_SHORTCUTS = [
  'about',
  'projects',
  'experience',
  'skills',
  'resume',
  'contact',
] as const satisfies readonly AppId[]

export type DesktopShortcutId = (typeof DESKTOP_SHORTCUTS)[number]

export const DESKTOP_SHORTCUT_LABELS: Record<DesktopShortcutId, string> = {
  about: 'About Me',
  projects: 'Projects',
  experience: 'Experience',
  skills: 'Tech Stack',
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
  { id: 'finder', label: 'Projects', macIcon: 'finder', appId: 'projects' },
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
