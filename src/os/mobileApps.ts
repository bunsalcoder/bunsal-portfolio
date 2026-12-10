import type { AppId } from './types'
import { APP_BY_ID, DESKTOP_SHORTCUTS, SIDE_NAV_ORDER } from './apps'
import {
  getLaunchpadCategoryForApp,
  LAUNCHPAD_CATEGORIES,
} from './launchpad/categories'
import type { LaunchpadCategoryId } from './launchpad/types'

/** Dispatched when Control Center (or similar) should open Settings on a detail pane. */
export const SETTINGS_DETAIL_EVENT = 'bunsal:settings-detail'

let pendingSettingsDetail = false

/** Mark the next Settings open to land on the detail pane (survives mount timing). */
export function requestSettingsDetail() {
  pendingSettingsDetail = true
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(SETTINGS_DETAIL_EVENT))
  }
}

export function consumeSettingsDetailRequest() {
  const pending = pendingSettingsDetail
  pendingSettingsDetail = false
  return pending
}

/** Home-screen grid — portfolio apps + Settings. */
export const MOBILE_HOME_APPS = [
  ...DESKTOP_SHORTCUTS,
  'appearance',
] as const satisfies readonly AppId[]

/**
 * Floating dock — frequently used shortcuts that complement the home grid
 * rather than mirroring the primary portfolio row. Library + Search stay
 * separate in the Dock UI. Trimmed by width in `mobileDockAppsForWidth`.
 */
export const MOBILE_DOCK_APPS = [
  'projects',
  'resume',
  'contact',
  'appearance',
] as const satisfies readonly AppId[]

/**
 * App Library order — kept in sync with the side-nav / application registry.
 * Do not maintain a separate hand-curated app list.
 */
export const MOBILE_APP_LIBRARY_ORDER: AppId[] = [...SIDE_NAV_ORDER]

/** Library category sections derived from existing Launchpad metadata. */
export const MOBILE_LIBRARY_CATEGORIES = LAUNCHPAD_CATEGORIES.filter(
  (category) => category.id !== 'all',
) as ReadonlyArray<{
  id: Exclude<LaunchpadCategoryId, 'all'>
  label: string
}>

export function mobileAppTitle(id: AppId): string {
  if (id === 'appearance') return 'Settings'
  return APP_BY_ID[id].title
}

export function mobileAppShortLabel(id: AppId): string {
  if (id === 'about') return 'About Me'
  if (id === 'skills') return 'Tech Stack'
  if (id === 'appearance') return 'Settings'
  return APP_BY_ID[id].shortLabel
}

/** All mobile-shell applications from the shared registry order. */
export function listMobileLibraryApps(): AppId[] {
  return [...MOBILE_APP_LIBRARY_ORDER]
}

/** Case-insensitive filter across title and short label. */
export function filterMobileLibraryApps(
  apps: readonly AppId[],
  query: string,
): AppId[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return [...apps]

  return apps.filter((id) => {
    const title = mobileAppTitle(id).toLowerCase()
    const short = mobileAppShortLabel(id).toLowerCase()
    const registryTitle = APP_BY_ID[id].title.toLowerCase()
    return (
      title.includes(needle) ||
      short.includes(needle) ||
      registryTitle.includes(needle)
    )
  })
}

/** Group library apps by existing Launchpad categories (portfolio / system). */
export function groupMobileLibraryApps(
  apps: readonly AppId[],
): Array<{ id: Exclude<LaunchpadCategoryId, 'all'>; label: string; apps: AppId[] }> {
  return MOBILE_LIBRARY_CATEGORIES.map((category) => ({
    id: category.id,
    label: category.label,
    apps: apps.filter((id) => getLaunchpadCategoryForApp(id) === category.id),
  })).filter((group) => group.apps.length > 0)
}

/**
 * Responsive Dock primary apps — Library + Search stay separate in the UI.
 * Prefer intentional trimming over shrinking every icon.
 */
export function mobileDockAppsForWidth(width: number): AppId[] {
  if (width < 360) return [...MOBILE_DOCK_APPS.slice(0, 2)]
  if (width < 400) return [...MOBILE_DOCK_APPS.slice(0, 3)]
  return [...MOBILE_DOCK_APPS]
}
