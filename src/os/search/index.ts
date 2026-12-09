export {
  buildSearchCatalog,
  getSearchCatalog,
} from './catalog'
export {
  clearSpotlightHistory,
  createEmptySpotlightStore,
  pushSpotlightHistory,
  readSpotlightStore,
  sanitizeSpotlightStore,
  SPOTLIGHT_HISTORY_LIMIT,
  SPOTLIGHT_STORAGE_KEY,
  SPOTLIGHT_STORE_VERSION,
  writeSpotlightStore,
} from './history'
export {
  emptyGroupedResults,
  groupSearchResults,
  normalizeSearchQuery,
  rankSearchResults,
} from './match'
export {
  executeSearchItem,
  executeSearchTarget,
  type SpotlightExecuteDeps,
} from './execute'
export {
  SEARCH_CATEGORY_LABELS,
  type GroupedSearchResults,
  type RankedSearchResult,
  type SearchActionId,
  type SearchCategory,
  type SearchCategoryGroup,
  type SearchIcon,
  type SearchItem,
  type SearchTarget,
  type SpotlightHistoryEntry,
  type SpotlightHistoryStore,
} from './types'
