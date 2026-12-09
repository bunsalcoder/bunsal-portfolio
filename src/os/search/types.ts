import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import type { MacIconKind } from '../../components/os/icons/MacDockIcon'
import type { AppId } from '../types'
import type { WidgetCenterId } from '../widgets/center'

export type SearchCategory =
  | 'application'
  | 'project'
  | 'navigation'
  | 'action'

export type SearchCategoryGroup =
  | 'top'
  | 'applications'
  | 'projects'
  | 'navigation'
  | 'actions'

export type SearchActionId =
  | 'theme-dark'
  | 'theme-light'
  | 'open-widget-center'
  | 'open-notification-center'
  | 'open-control-center'
  | 'open-settings'
  | 'show-desktop'
  | 'open-mission-control'
  | `open-widget:${WidgetCenterId}`

export type SearchTarget =
  | { kind: 'app'; appId: AppId }
  | { kind: 'project'; projectId: string }
  | { kind: 'navigation'; appId: AppId; hint?: string }
  | { kind: 'action'; actionId: SearchActionId }

export type SearchIcon =
  | { type: 'mac'; kind: MacIconKind }
  | { type: 'fa'; icon: IconDefinition }

export type SearchItem = {
  id: string
  category: SearchCategory
  title: string
  description: string
  keywords: string[]
  icon: SearchIcon
  target: SearchTarget
}

export type RankedSearchResult = SearchItem & {
  score: number
  matchKind: 'exact' | 'prefix' | 'title' | 'keyword' | 'partial'
}

export type GroupedSearchResults = {
  top: RankedSearchResult[]
  applications: RankedSearchResult[]
  projects: RankedSearchResult[]
  navigation: RankedSearchResult[]
  actions: RankedSearchResult[]
  flat: RankedSearchResult[]
}

export type SpotlightHistoryEntry = {
  query: string
  /** ISO timestamp when the query was recorded. */
  at: string
  /** Optional last-selected result metadata (not a full payload). */
  result?: {
    id: string
    title: string
    category: SearchCategory
  }
}

export type SpotlightHistoryStoreV1 = {
  version: 1
  recent: SpotlightHistoryEntry[]
}

export type SpotlightHistoryStore = SpotlightHistoryStoreV1

export const SEARCH_CATEGORY_LABELS: Record<SearchCategoryGroup, string> = {
  top: 'Top Results',
  applications: 'Applications',
  projects: 'Projects',
  navigation: 'Navigation',
  actions: 'Actions',
}
