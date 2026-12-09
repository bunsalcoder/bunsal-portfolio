import type { AppId } from '../types'
import type { LaunchpadCategoryId, LaunchpadCategoryMeta } from './types'

/**
 * Local classification for Launchpad only — does not alter APPS metadata.
 * Portfolio apps are content surfaces; System Settings is the sole system app.
 * Productivity / Utilities are omitted until the registry has matching apps.
 */
export const LAUNCHPAD_APP_CATEGORY: Record<
  AppId,
  Exclude<LaunchpadCategoryId, 'all'>
> = {
  about: 'portfolio',
  projects: 'portfolio',
  experience: 'portfolio',
  skills: 'portfolio',
  resume: 'portfolio',
  contact: 'portfolio',
  appearance: 'system',
}

export const LAUNCHPAD_CATEGORIES: readonly LaunchpadCategoryMeta[] = [
  { id: 'all', label: 'All' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'system', label: 'System' },
] as const

export function getLaunchpadCategoryForApp(
  id: AppId,
): Exclude<LaunchpadCategoryId, 'all'> {
  return LAUNCHPAD_APP_CATEGORY[id]
}

export function appMatchesLaunchpadCategory(
  id: AppId,
  category: LaunchpadCategoryId,
): boolean {
  if (category === 'all') return true
  return LAUNCHPAD_APP_CATEGORY[id] === category
}
