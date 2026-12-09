import { APPS } from '../apps'
import type { AppId } from '../types'
import {
  DEFAULT_DESKTOP_NAME,
  MAX_VIRTUAL_DESKTOPS,
} from './constants'
import type { DesktopId, VirtualDesktop, VirtualDesktopsStore } from './types'

export function createDesktopId(existing: Iterable<string> = []): DesktopId {
  const taken = new Set(existing)
  for (let i = 0; i < 64; i += 1) {
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `desk-${crypto.randomUUID()}`
        : `desk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
    if (!taken.has(id)) return id
  }
  return `desk-${Date.now()}-${taken.size}`
}

export function createDefaultDesktop(
  name = DEFAULT_DESKTOP_NAME,
  order = 0,
): VirtualDesktop {
  return {
    id: createDesktopId(),
    name,
    order,
  }
}

export function createEmptyVirtualDesktopsStore(): VirtualDesktopsStore {
  const desktop = createDefaultDesktop()
  return {
    version: 1,
    desktops: [desktop],
    activeDesktopId: desktop.id,
    assignments: {},
  }
}

export function sortDesktops(desktops: VirtualDesktop[]): VirtualDesktop[] {
  return [...desktops].sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
}

export function reindexDesktops(desktops: VirtualDesktop[]): VirtualDesktop[] {
  return sortDesktops(desktops).map((desk, index) => ({
    ...desk,
    order: index,
  }))
}

export function findDesktop(
  desktops: VirtualDesktop[],
  id: DesktopId,
): VirtualDesktop | undefined {
  return desktops.find((desk) => desk.id === id)
}

export function nextDesktopName(desktops: VirtualDesktop[]): string {
  const used = new Set(desktops.map((desk) => desk.name.trim().toLowerCase()))
  let n = desktops.length + 1
  while (used.has(`desktop ${n}`)) n += 1
  return `Desktop ${n}`
}

export function canCreateDesktop(desktops: VirtualDesktop[]): boolean {
  return desktops.length < MAX_VIRTUAL_DESKTOPS
}

export function canRemoveDesktop(desktops: VirtualDesktop[]): boolean {
  return desktops.length > 1
}

/**
 * Prefer the previous (left) neighbor; otherwise the next (right).
 * Returns null when the desktop is the only remaining one.
 */
export function adjacentDesktopId(
  desktops: VirtualDesktop[],
  removeId: DesktopId,
): DesktopId | null {
  const ordered = sortDesktops(desktops)
  const index = ordered.findIndex((desk) => desk.id === removeId)
  if (index < 0 || ordered.length <= 1) return null
  if (index > 0) return ordered[index - 1]!.id
  return ordered[index + 1]!.id
}

export function resolveAssignment(
  assignments: Partial<Record<AppId, DesktopId>>,
  appId: AppId,
  desktops: VirtualDesktop[],
  fallbackId: DesktopId,
): DesktopId {
  const ordered = sortDesktops(desktops)
  const fallback =
    findDesktop(ordered, fallbackId)?.id ?? ordered[0]?.id ?? fallbackId
  const assigned = assignments[appId]
  if (assigned && findDesktop(ordered, assigned)) return assigned
  return fallback
}

export function sanitizeDesktopName(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback
  const trimmed = value.replace(/\s+/g, ' ').trim()
  if (!trimmed) return fallback
  return trimmed.slice(0, 40)
}

export function withAssignment(
  store: VirtualDesktopsStore,
  appId: AppId,
  desktopId: DesktopId,
): VirtualDesktopsStore {
  if (!findDesktop(store.desktops, desktopId)) return store
  if (store.assignments[appId] === desktopId) return store
  return {
    ...store,
    assignments: {
      ...store.assignments,
      [appId]: desktopId,
    },
  }
}

export function createDesktopInStore(
  store: VirtualDesktopsStore,
  name?: string,
): VirtualDesktopsStore | null {
  if (!canCreateDesktop(store.desktops)) return null
  const desktop: VirtualDesktop = {
    id: createDesktopId(store.desktops.map((d) => d.id)),
    name: sanitizeDesktopName(name, nextDesktopName(store.desktops)),
    order: store.desktops.length,
  }
  return {
    ...store,
    desktops: reindexDesktops([...store.desktops, desktop]),
  }
}

export function renameDesktopInStore(
  store: VirtualDesktopsStore,
  id: DesktopId,
  name: string,
): VirtualDesktopsStore {
  if (!findDesktop(store.desktops, id)) return store
  const nextName = sanitizeDesktopName(name, findDesktop(store.desktops, id)!.name)
  return {
    ...store,
    desktops: store.desktops.map((desk) =>
      desk.id === id ? { ...desk, name: nextName } : desk,
    ),
  }
}

export type RemoveDesktopResult = {
  store: VirtualDesktopsStore
  destinationId: DesktopId
  movedAppIds: AppId[]
} | null

export function removeDesktopInStore(
  store: VirtualDesktopsStore,
  id: DesktopId,
): RemoveDesktopResult {
  if (!canRemoveDesktop(store.desktops)) return null
  if (!findDesktop(store.desktops, id)) return null

  const destinationId = adjacentDesktopId(store.desktops, id)
  if (!destinationId) return null

  const remaining = reindexDesktops(store.desktops.filter((desk) => desk.id !== id))
  const movedAppIds: AppId[] = []
  const assignments: Partial<Record<AppId, DesktopId>> = { ...store.assignments }

  for (const app of APPS) {
    const current = assignments[app.id]
    if (current === id) {
      assignments[app.id] = destinationId
      movedAppIds.push(app.id)
    } else if (current && !findDesktop(remaining, current)) {
      assignments[app.id] = destinationId
      movedAppIds.push(app.id)
    }
  }

  const activeDesktopId =
    store.activeDesktopId === id ? destinationId : store.activeDesktopId

  return {
    store: {
      ...store,
      desktops: remaining,
      activeDesktopId: findDesktop(remaining, activeDesktopId)
        ? activeDesktopId
        : remaining[0]!.id,
      assignments,
    },
    destinationId,
    movedAppIds,
  }
}

export function switchDesktopInStore(
  store: VirtualDesktopsStore,
  id: DesktopId,
): VirtualDesktopsStore {
  if (!findDesktop(store.desktops, id)) return store
  if (store.activeDesktopId === id) return store
  return { ...store, activeDesktopId: id }
}

/** Clamp index; returns the active index when delta would leave the list. */
export function desktopIndexAfterDelta(
  desktops: VirtualDesktop[],
  activeId: DesktopId,
  delta: number,
  wrap = true,
): number {
  const ordered = sortDesktops(desktops)
  if (ordered.length === 0) return 0
  const current = ordered.findIndex((desk) => desk.id === activeId)
  const index = current >= 0 ? current : 0
  if (wrap) {
    return (index + delta + ordered.length) % ordered.length
  }
  return Math.min(Math.max(index + delta, 0), ordered.length - 1)
}

export function neighboringDesktopId(
  desktops: VirtualDesktop[],
  activeId: DesktopId,
  delta: number,
  wrap = true,
): DesktopId | null {
  const ordered = sortDesktops(desktops)
  if (ordered.length <= 1) return null
  const nextIndex = desktopIndexAfterDelta(ordered, activeId, delta, wrap)
  const current = ordered.findIndex((desk) => desk.id === activeId)
  if (!wrap && nextIndex === current) return null
  return ordered[nextIndex]?.id ?? null
}
