/**
 * Recently launched applications for Launchpad.
 * Dedicated `os-launchpad` key (versioned) so desktop prefs stay UI-only.
 *
 * WindowManager signals launches via `bunsal:app-open` (see bindLaunchpadRecentListener)
 * so this module is never imported into the main React chunk — Rolldown's shared
 * minify scope was overwriting short import bindings (e.g. `nt`) with React
 * scheduler locals, breaking record/read at runtime.
 */

import { APPS } from '../apps'
import type { AppId } from '../types'
import type { LaunchpadRecentStore, LaunchpadRecentStoreV1 } from './types'

export const LAUNCHPAD_STORAGE_KEY = 'os-launchpad'
export const LAUNCHPAD_STORE_VERSION = 1 as const
export const LAUNCHPAD_RECENT_LIMIT = 6
export const LAUNCHPAD_APP_OPEN_EVENT = 'bunsal:app-open'

const VALID_APP_IDS = new Set<AppId>(APPS.map((app) => app.id))

const EMPTY_STORE: LaunchpadRecentStoreV1 = {
  version: LAUNCHPAD_STORE_VERSION,
  recent: [],
}

function isAppId(value: unknown): value is AppId {
  return typeof value === 'string' && VALID_APP_IDS.has(value as AppId)
}

function dedupeRecent(ids: readonly AppId[]): AppId[] {
  const seen = new Set<AppId>()
  const next: AppId[] = []
  for (const id of ids) {
    if (!isAppId(id) || seen.has(id)) continue
    seen.add(id)
    next.push(id)
    if (next.length >= LAUNCHPAD_RECENT_LIMIT) break
  }
  return next
}

export function createEmptyLaunchpadStore(): LaunchpadRecentStore {
  return { version: LAUNCHPAD_STORE_VERSION, recent: [] }
}

export function sanitizeLaunchpadStore(value: unknown): LaunchpadRecentStore {
  if (!value || typeof value !== 'object') {
    return createEmptyLaunchpadStore()
  }

  const raw = value as Record<string, unknown>
  if (!Array.isArray(raw.recent)) {
    return createEmptyLaunchpadStore()
  }

  return {
    version: LAUNCHPAD_STORE_VERSION,
    recent: dedupeRecent(raw.recent.filter(isAppId) as AppId[]),
  }
}

export function readLaunchpadStore(): LaunchpadRecentStore {
  try {
    const raw = localStorage.getItem(LAUNCHPAD_STORAGE_KEY)
    if (!raw) return createEmptyLaunchpadStore()
    return sanitizeLaunchpadStore(JSON.parse(raw) as unknown)
  } catch {
    return createEmptyLaunchpadStore()
  }
}

export function writeLaunchpadStore(store: LaunchpadRecentStore): void {
  try {
    localStorage.setItem(
      LAUNCHPAD_STORAGE_KEY,
      JSON.stringify({
        version: LAUNCHPAD_STORE_VERSION,
        recent: dedupeRecent(store.recent),
      } satisfies LaunchpadRecentStoreV1),
    )
  } catch {
    // Quota / private mode — ignore persistence failures.
  }
}

export function clearLaunchpadRecent(): LaunchpadRecentStore {
  const empty = createEmptyLaunchpadStore()
  writeLaunchpadStore(empty)
  return empty
}

/** Record a successful application open. */
export function recordRecentApp(id: AppId): LaunchpadRecentStore {
  if (!isAppId(id)) return readLaunchpadStore()

  const recent = dedupeRecent([id, ...readLaunchpadStore().recent])
  const next: LaunchpadRecentStore = {
    version: LAUNCHPAD_STORE_VERSION,
    recent,
  }
  writeLaunchpadStore(next)
  return next
}

/** Notify listeners that an application was opened (WindowManager → Launchpad). */
export function emitAppOpen(id: AppId): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(LAUNCHPAD_APP_OPEN_EVENT, { detail: { appId: id } }),
  )
}

let listenerBound = false

function onAppOpenEvent(event: Event) {
  const detail = (event as CustomEvent<{ appId?: unknown }>).detail
  const appId = detail?.appId
  if (isAppId(appId)) recordRecentApp(appId)
}

/** Subscribe once; safe to call repeatedly from app bootstrap. */
export function bindLaunchpadRecentListener(): () => void {
  if (typeof window === 'undefined') return () => {}
  if (!listenerBound) {
    window.addEventListener(LAUNCHPAD_APP_OPEN_EVENT, onAppOpenEvent)
    listenerBound = true
  }
  return () => {
    if (!listenerBound) return
    window.removeEventListener(LAUNCHPAD_APP_OPEN_EVENT, onAppOpenEvent)
    listenerBound = false
  }
}

export const LaunchpadRecent = Object.freeze({
  key: LAUNCHPAD_STORAGE_KEY,
  limit: LAUNCHPAD_RECENT_LIMIT,
  read: readLaunchpadStore,
  clear: clearLaunchpadRecent,
  record: recordRecentApp,
  emit: emitAppOpen,
})

export { EMPTY_STORE as EMPTY_LAUNCHPAD_STORE }
