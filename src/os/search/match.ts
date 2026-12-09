import type {
  GroupedSearchResults,
  RankedSearchResult,
  SearchItem,
} from './types'

const TOP_RESULT_LIMIT = 3

/** Normalize whitespace and case for comparison. */
export function normalizeSearchQuery(query: string): string {
  return query.trim().replace(/\s+/g, ' ').toLowerCase()
}

function tokenize(value: string): string[] {
  return normalizeSearchQuery(value)
    .split(/[\s/_.,:;|+()-]+/)
    .filter(Boolean)
}

function scoreItem(item: SearchItem, query: string): RankedSearchResult | null {
  if (!query) return null

  const title = normalizeSearchQuery(item.title)
  const description = normalizeSearchQuery(item.description)
  const keywordBlob = normalizeSearchQuery(item.keywords.join(' '))
  const haystack = `${title} ${description} ${keywordBlob}`

  if (title === query) {
    return { ...item, score: 1000, matchKind: 'exact' }
  }

  if (title.startsWith(query)) {
    return { ...item, score: 850, matchKind: 'prefix' }
  }

  const titleTokens = tokenize(item.title)
  if (titleTokens.some((token) => token.startsWith(query))) {
    return { ...item, score: 780, matchKind: 'prefix' }
  }

  if (title.includes(query)) {
    return { ...item, score: 700, matchKind: 'title' }
  }

  if (titleTokens.some((token) => token.includes(query))) {
    return { ...item, score: 640, matchKind: 'partial' }
  }

  if (keywordBlob.includes(query) || item.keywords.some((k) => normalizeSearchQuery(k).includes(query))) {
    return { ...item, score: 520, matchKind: 'keyword' }
  }

  const queryTokens = tokenize(query)
  if (queryTokens.length > 1) {
    const allPresent = queryTokens.every((token) => haystack.includes(token))
    if (allPresent) {
      const titleHits = queryTokens.filter((token) => title.includes(token)).length
      return {
        ...item,
        score: 480 + titleHits * 40,
        matchKind: 'partial',
      }
    }
  }

  // Partial-word: any query token is a substring of a haystack token.
  const hayTokens = tokenize(haystack)
  const partialHits = queryTokens.filter((qToken) =>
    hayTokens.some((hToken) => hToken.includes(qToken) || qToken.includes(hToken)),
  ).length

  if (partialHits > 0 && partialHits === queryTokens.length) {
    return { ...item, score: 360 + partialHits * 20, matchKind: 'partial' }
  }

  if (description.includes(query)) {
    return { ...item, score: 300, matchKind: 'partial' }
  }

  return null
}

function byScoreThenTitle(a: RankedSearchResult, b: RankedSearchResult) {
  if (b.score !== a.score) return b.score - a.score
  return a.title.localeCompare(b.title)
}

export function rankSearchResults(
  items: readonly SearchItem[],
  rawQuery: string,
): RankedSearchResult[] {
  const query = normalizeSearchQuery(rawQuery)
  if (!query) return []

  const ranked: RankedSearchResult[] = []
  for (const item of items) {
    const hit = scoreItem(item, query)
    if (hit) ranked.push(hit)
  }
  ranked.sort(byScoreThenTitle)
  return ranked
}

export function groupSearchResults(
  ranked: readonly RankedSearchResult[],
): GroupedSearchResults {
  const top = ranked.slice(0, TOP_RESULT_LIMIT)
  const topIds = new Set(top.map((item) => item.id))

  const applications = ranked.filter(
    (item) => item.category === 'application' && !topIds.has(item.id),
  )
  const projects = ranked.filter(
    (item) => item.category === 'project' && !topIds.has(item.id),
  )
  const navigation = ranked.filter(
    (item) => item.category === 'navigation' && !topIds.has(item.id),
  )
  const actions = ranked.filter(
    (item) => item.category === 'action' && !topIds.has(item.id),
  )

  const flat = [
    ...top,
    ...applications,
    ...projects,
    ...navigation,
    ...actions,
  ]

  return { top, applications, projects, navigation, actions, flat }
}

export function emptyGroupedResults(): GroupedSearchResults {
  return {
    top: [],
    applications: [],
    projects: [],
    navigation: [],
    actions: [],
    flat: [],
  }
}
