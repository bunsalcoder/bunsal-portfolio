/**
 * Spotlight recent-search persistence.
 * Dedicated `os-spotlight` key (versioned) so desktop prefs stay UI-only.
 */

import type {
  SearchCategory,
  SpotlightHistoryEntry,
  SpotlightHistoryStore,
  SpotlightHistoryStoreV1,
} from './types'

export const SPOTLIGHT_STORAGE_KEY = 'os-spotlight'
export const SPOTLIGHT_STORE_VERSION = 1 as const
export const SPOTLIGHT_HISTORY_LIMIT = 10

const EMPTY_STORE: SpotlightHistoryStoreV1 = {
  version: SPOTLIGHT_STORE_VERSION,
  recent: [],
}

function isSearchCategory(value: unknown): value is SearchCategory {
  return (
    value === 'application' ||
    value === 'project' ||
    value === 'navigation' ||
    value === 'action'
  )
}

function sanitizeEntry(value: unknown): SpotlightHistoryEntry | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  const query = typeof raw.query === 'string' ? raw.query.trim() : ''
  if (!query) return null

  const at =
    typeof raw.at === 'string' && raw.at.length > 0
      ? raw.at
      : new Date(0).toISOString()

  let result: SpotlightHistoryEntry['result']
  if (raw.result && typeof raw.result === 'object') {
    const meta = raw.result as Record<string, unknown>
    if (
      typeof meta.id === 'string' &&
      typeof meta.title === 'string' &&
      isSearchCategory(meta.category)
    ) {
      result = {
        id: meta.id,
        title: meta.title,
        category: meta.category,
      }
    }
  }

  return result ? { query, at, result } : { query, at }
}

function isStoreV1(value: unknown): value is SpotlightHistoryStoreV1 {
  if (!value || typeof value !== 'object') return false
  const raw = value as Record<string, unknown>
  return raw.version === 1 && Array.isArray(raw.recent)
}

export function createEmptySpotlightStore(): SpotlightHistoryStore {
  return { version: SPOTLIGHT_STORE_VERSION, recent: [] }
}

export function sanitizeSpotlightStore(value: unknown): SpotlightHistoryStore {
  if (!value || typeof value !== 'object') {
    return createEmptySpotlightStore()
  }

  const raw = value as Record<string, unknown>

  if (raw.version !== undefined && raw.version !== 1) {
    if (Array.isArray(raw.recent)) {
      return {
        version: SPOTLIGHT_STORE_VERSION,
        recent: dedupeRecent(raw.recent.map(sanitizeEntry).filter(Boolean) as SpotlightHistoryEntry[]),
      }
    }
    return createEmptySpotlightStore()
  }

  if (isStoreV1(value)) {
    return {
      version: SPOTLIGHT_STORE_VERSION,
      recent: dedupeRecent(
        value.recent.map(sanitizeEntry).filter(Boolean) as SpotlightHistoryEntry[],
      ),
    }
  }

  if (Array.isArray(raw.recent)) {
    return {
      version: SPOTLIGHT_STORE_VERSION,
      recent: dedupeRecent(
        raw.recent.map(sanitizeEntry).filter(Boolean) as SpotlightHistoryEntry[],
      ),
    }
  }

  return createEmptySpotlightStore()
}

function normalizeQueryKey(query: string) {
  return query.trim().replace(/\s+/g, ' ').toLowerCase()
}

function dedupeRecent(entries: SpotlightHistoryEntry[]): SpotlightHistoryEntry[] {
  const seen = new Set<string>()
  const next: SpotlightHistoryEntry[] = []
  for (const entry of entries) {
    const key = normalizeQueryKey(entry.query)
    if (!key || seen.has(key)) continue
    seen.add(key)
    next.push({
      query: entry.query.trim().replace(/\s+/g, ' '),
      at: entry.at,
      ...(entry.result ? { result: entry.result } : {}),
    })
    if (next.length >= SPOTLIGHT_HISTORY_LIMIT) break
  }
  return next
}

export function readSpotlightStore(): SpotlightHistoryStore {
  try {
    const raw = localStorage.getItem(SPOTLIGHT_STORAGE_KEY)
    if (!raw) return createEmptySpotlightStore()
    return sanitizeSpotlightStore(JSON.parse(raw) as unknown)
  } catch {
    return createEmptySpotlightStore()
  }
}

export function writeSpotlightStore(store: SpotlightHistoryStore): void {
  try {
    localStorage.setItem(
      SPOTLIGHT_STORAGE_KEY,
      JSON.stringify({
        version: SPOTLIGHT_STORE_VERSION,
        recent: dedupeRecent(store.recent),
      } satisfies SpotlightHistoryStoreV1),
    )
  } catch {
    // Quota / private mode — ignore persistence failures.
  }
}

export function clearSpotlightHistory(): SpotlightHistoryStore {
  const empty = createEmptySpotlightStore()
  writeSpotlightStore(empty)
  return empty
}

export function pushSpotlightHistory(
  query: string,
  result?: SpotlightHistoryEntry['result'],
): SpotlightHistoryStore {
  const normalized = query.trim().replace(/\s+/g, ' ')
  if (!normalized) return readSpotlightStore()

  const current = readSpotlightStore()
  const entry: SpotlightHistoryEntry = {
    query: normalized,
    at: new Date().toISOString(),
    ...(result ? { result } : {}),
  }

  const recent = dedupeRecent([entry, ...current.recent])
  const next: SpotlightHistoryStore = {
    version: SPOTLIGHT_STORE_VERSION,
    recent,
  }
  writeSpotlightStore(next)
  return next
}

export { EMPTY_STORE as EMPTY_SPOTLIGHT_STORE }
