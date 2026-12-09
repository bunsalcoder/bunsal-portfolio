import type { AppId } from '../types'

/**
 * Launchpad category ids. Only categories with a real classification
 * for registered apps are exposed in the UI.
 */
export type LaunchpadCategoryId = 'all' | 'portfolio' | 'system'

export type LaunchpadCategoryMeta = {
  id: LaunchpadCategoryId
  label: string
}

export type LaunchpadRecentStoreV1 = {
  version: 1
  recent: AppId[]
}

export type LaunchpadRecentStore = LaunchpadRecentStoreV1
