import { expect, test } from '@playwright/test'
import {
  adjacentDesktopId,
  canCreateDesktop,
  canRemoveDesktop,
  createDesktopInStore,
  createEmptyVirtualDesktopsStore,
  neighboringDesktopId,
  removeDesktopInStore,
  renameDesktopInStore,
  resolveAssignment,
  sanitizeVirtualDesktopsStore,
  sortDesktops,
  VIRTUAL_DESKTOPS_STORAGE_KEY,
  withAssignment,
} from '../../src/os/virtualDesktops'

test.describe('Virtual desktops model', () => {
  test('first-time store creates one default desktop', () => {
    const store = createEmptyVirtualDesktopsStore()
    expect(store.desktops).toHaveLength(1)
    expect(store.desktops[0]?.name).toBe('Desktop 1')
    expect(store.activeDesktopId).toBe(store.desktops[0]?.id)
    expect(store.version).toBe(1)
  })

  test('creates, renames, and refuses duplicate-destroy of last desktop', () => {
    let store = createEmptyVirtualDesktopsStore()
    expect(canRemoveDesktop(store.desktops)).toBe(false)
    expect(removeDesktopInStore(store, store.desktops[0]!.id)).toBeNull()

    const created = createDesktopInStore(store)
    expect(created).not.toBeNull()
    store = created!
    expect(store.desktops).toHaveLength(2)
    expect(canCreateDesktop(store.desktops)).toBe(true)
    expect(canRemoveDesktop(store.desktops)).toBe(true)

    store = renameDesktopInStore(store, store.desktops[1]!.id, '  Work  ')
    expect(store.desktops[1]?.name).toBe('Work')
  })

  test('removal reassigns windows to the adjacent desktop', () => {
    let store = createEmptyVirtualDesktopsStore()
    store = createDesktopInStore(store, 'Desktop 2')!
    store = createDesktopInStore(store, 'Desktop 3')!
    const ordered = sortDesktops(store.desktops)
    const middle = ordered[1]!
    const destination = adjacentDesktopId(ordered, middle.id)
    expect(destination).toBe(ordered[0]!.id)

    store = withAssignment(store, 'about', middle.id)
    store = withAssignment(store, 'projects', middle.id)
    store = { ...store, activeDesktopId: middle.id }

    const result = removeDesktopInStore(store, middle.id)
    expect(result).not.toBeNull()
    expect(result!.destinationId).toBe(destination)
    expect(result!.store.desktops).toHaveLength(2)
    expect(result!.store.assignments.about).toBe(destination)
    expect(result!.store.assignments.projects).toBe(destination)
    expect(result!.store.activeDesktopId).toBe(destination)
    expect(findDesktopGone(result!.store.desktops, middle.id)).toBe(true)
  })

  test('keyboard neighbor wrap stays consistent', () => {
    let store = createEmptyVirtualDesktopsStore()
    store = createDesktopInStore(store)!
    const ordered = sortDesktops(store.desktops)
    const first = ordered[0]!.id
    const second = ordered[1]!.id

    expect(neighboringDesktopId(ordered, first, 1, true)).toBe(second)
    expect(neighboringDesktopId(ordered, second, 1, true)).toBe(first)
    expect(neighboringDesktopId(ordered, first, -1, true)).toBe(second)
  })

  test('resolveAssignment recovers missing desktop ids', () => {
    const store = createEmptyVirtualDesktopsStore()
    const id = resolveAssignment(
      { about: 'missing-desk' },
      'about',
      store.desktops,
      store.activeDesktopId,
    )
    expect(id).toBe(store.activeDesktopId)
  })
})

test.describe('Virtual desktops persistence sanitize', () => {
  test('recovers malformed JSON-shaped payloads', () => {
    expect(sanitizeVirtualDesktopsStore(null).desktops).toHaveLength(1)
    expect(sanitizeVirtualDesktopsStore('nope').desktops).toHaveLength(1)
    expect(sanitizeVirtualDesktopsStore({ version: 99 }).desktops).toHaveLength(
      1,
    )

    const recovered = sanitizeVirtualDesktopsStore({
      version: 1,
      desktops: [
        { id: 'a', name: 'Alpha', order: 1 },
        { id: 'a', name: 'Duplicate', order: 0 },
        { id: '', name: 'Bad' },
        { name: 'No id' },
        { id: 'b', name: '  Beta  ', order: 0 },
      ],
      activeDesktopId: 'missing',
      assignments: {
        about: 'gone',
        projects: 'b',
        contact: 12,
      },
    })

    expect(recovered.desktops.map((d) => d.id).sort()).toEqual(['a', 'b'])
    expect(recovered.desktops.find((d) => d.id === 'b')?.name).toBe('Beta')
    expect(recovered.activeDesktopId).toBe(recovered.desktops[0]!.id)
    expect(recovered.assignments.projects).toBe('b')
    expect(recovered.assignments.about).toBe(recovered.activeDesktopId)
    expect(recovered.assignments.contact).toBeUndefined()
  })

  test('storage key is dedicated and versioned', () => {
    expect(VIRTUAL_DESKTOPS_STORAGE_KEY).toBe('os-virtual-desktops')
  })
})

function findDesktopGone(
  desktops: { id: string }[],
  id: string,
): boolean {
  return !desktops.some((desk) => desk.id === id)
}
