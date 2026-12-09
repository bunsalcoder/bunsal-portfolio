/**
 * Virtual desktop persistence.
 * Dedicated `os-virtual-desktops` key (versioned) so desktop prefs stay UI-only.
 */

import { APPS } from '../apps'
import type { AppId } from '../types'
import {
  VIRTUAL_DESKTOPS_STORAGE_KEY,
  VIRTUAL_DESKTOPS_STORE_VERSION,
} from './constants'
import {
  createEmptyVirtualDesktopsStore,
  findDesktop,
  reindexDesktops,
  sanitizeDesktopName,
  sortDesktops,
} from './model'
import type {
  DesktopId,
  VirtualDesktop,
  VirtualDesktopsStore,
} from './types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function sanitizeDesktop(
  value: unknown,
  index: number,
  usedIds: Set<string>,
): VirtualDesktop | null {
  if (!isRecord(value)) return null
  const rawId = typeof value.id === 'string' ? value.id.trim() : ''
  if (!rawId || usedIds.has(rawId)) return null
  usedIds.add(rawId)
  const order =
    typeof value.order === 'number' && Number.isFinite(value.order)
      ? Math.max(0, Math.floor(value.order))
      : index
  return {
    id: rawId,
    name: sanitizeDesktopName(value.name, `Desktop ${index + 1}`),
    order,
  }
}

function sanitizeAssignments(
  value: unknown,
  desktops: VirtualDesktop[],
  fallbackId: DesktopId,
): Partial<Record<AppId, DesktopId>> {
  const assignments: Partial<Record<AppId, DesktopId>> = {}
  if (!isRecord(value)) return assignments

  for (const app of APPS) {
    const assigned = value[app.id]
    if (typeof assigned !== 'string') continue
    if (findDesktop(desktops, assigned)) {
      assignments[app.id] = assigned
    } else {
      assignments[app.id] = fallbackId
    }
  }
  return assignments
}

/** Validate / recover any unknown payload into a safe store. */
export function sanitizeVirtualDesktopsStore(
  value: unknown,
): VirtualDesktopsStore {
  if (!isRecord(value)) return createEmptyVirtualDesktopsStore()

  const version = value.version
  if (version !== VIRTUAL_DESKTOPS_STORE_VERSION && version !== 1) {
    // Unknown future/past version — migrate by recovering valid fields when possible.
    // Fall through with best-effort parse rather than wiping silently if structure matches.
  }

  const usedIds = new Set<string>()
  const rawDesktops = Array.isArray(value.desktops) ? value.desktops : []
  const desktops = reindexDesktops(
    rawDesktops
      .map((entry, index) => sanitizeDesktop(entry, index, usedIds))
      .filter((entry): entry is VirtualDesktop => entry !== null),
  )

  if (desktops.length === 0) return createEmptyVirtualDesktopsStore()

  const preferredActive =
    typeof value.activeDesktopId === 'string' ? value.activeDesktopId : ''
  const activeDesktopId = findDesktop(desktops, preferredActive)
    ? preferredActive
    : desktops[0]!.id

  return {
    version: VIRTUAL_DESKTOPS_STORE_VERSION,
    desktops: sortDesktops(desktops),
    activeDesktopId,
    assignments: sanitizeAssignments(
      value.assignments,
      desktops,
      activeDesktopId,
    ),
  }
}

export function loadVirtualDesktopsStore(): VirtualDesktopsStore {
  if (typeof localStorage === 'undefined') {
    return createEmptyVirtualDesktopsStore()
  }
  try {
    const raw = localStorage.getItem(VIRTUAL_DESKTOPS_STORAGE_KEY)
    if (raw == null) return createEmptyVirtualDesktopsStore()
    return sanitizeVirtualDesktopsStore(JSON.parse(raw) as unknown)
  } catch {
    return createEmptyVirtualDesktopsStore()
  }
}

export function saveVirtualDesktopsStore(store: VirtualDesktopsStore): void {
  if (typeof localStorage === 'undefined') return
  try {
    const payload: VirtualDesktopsStore = {
      version: VIRTUAL_DESKTOPS_STORE_VERSION,
      desktops: sortDesktops(store.desktops),
      activeDesktopId: store.activeDesktopId,
      assignments: store.assignments,
    }
    localStorage.setItem(
      VIRTUAL_DESKTOPS_STORAGE_KEY,
      JSON.stringify(payload),
    )
  } catch {
    // Quota / private mode — ignore persistence failures.
  }
}

export {
  VIRTUAL_DESKTOPS_STORAGE_KEY,
  VIRTUAL_DESKTOPS_STORE_VERSION,
}
