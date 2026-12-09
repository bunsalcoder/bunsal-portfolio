import { expect, test } from '@playwright/test'
import { APPS } from '../../src/os/apps'
import {
  createEmptyLaunchpadStore,
  filterLaunchpadApps,
  getLaunchpadApps,
  LAUNCHPAD_APP_CATEGORY,
  LAUNCHPAD_CATEGORIES,
  LAUNCHPAD_RECENT_LIMIT,
  sanitizeLaunchpadStore,
} from '../../src/os/launchpad'

test.describe('Launchpad application catalog', () => {
  test('reads unique apps from the shared APPS registry', () => {
    const apps = getLaunchpadApps()
    expect(apps.length).toBe(APPS.length)
    expect(new Set(apps.map((app) => app.id)).size).toBe(apps.length)
    for (const app of apps) {
      expect(APPS.some((entry) => entry.id === app.id)).toBeTruthy()
    }
  })

  test('classifies only portfolio and system categories', () => {
    expect(LAUNCHPAD_CATEGORIES.map((c) => c.id)).toEqual([
      'all',
      'portfolio',
      'system',
    ])
    expect(LAUNCHPAD_APP_CATEGORY.appearance).toBe('system')
    expect(LAUNCHPAD_APP_CATEGORY.projects).toBe('portfolio')
    expect(filterLaunchpadApps('system', '').map((a) => a.id)).toEqual([
      'appearance',
    ])
    expect(
      filterLaunchpadApps('portfolio', '').every(
        (app) => app.id !== 'appearance',
      ),
    ).toBeTruthy()
  })

  test('reuses Spotlight matching for case-insensitive partial search', () => {
    const about = filterLaunchpadApps('all', 'about me')
    expect(about.some((app) => app.id === 'about')).toBeTruthy()

    const partial = filterLaunchpadApps('all', 'sett')
    expect(partial.some((app) => app.id === 'appearance')).toBeTruthy()

    const empty = filterLaunchpadApps('all', 'zzzz-not-an-app')
    expect(empty).toEqual([])
  })
})

test.describe('Launchpad recent store', () => {
  test('sanitizes malformed payloads and enforces uniqueness + limit', () => {
    expect(sanitizeLaunchpadStore(null)).toEqual(createEmptyLaunchpadStore())
    expect(
      sanitizeLaunchpadStore({ version: 1, recent: ['nope', 12, null] }),
    ).toEqual(createEmptyLaunchpadStore())

    const many = Array.from(
      { length: LAUNCHPAD_RECENT_LIMIT + 4 },
      (_, i) => APPS[i % APPS.length]!.id,
    )
    const sanitized = sanitizeLaunchpadStore({ version: 1, recent: many })
    expect(sanitized.recent.length).toBeLessThanOrEqual(LAUNCHPAD_RECENT_LIMIT)
    expect(new Set(sanitized.recent).size).toBe(sanitized.recent.length)
    for (const id of sanitized.recent) {
      expect(id in LAUNCHPAD_APP_CATEGORY).toBeTruthy()
    }
  })

  test('dedupes recent ids most-recent-first when sanitizing', () => {
    const sanitized = sanitizeLaunchpadStore({
      version: 1,
      recent: ['about', 'projects', 'about', 'resume'],
    })
    expect(sanitized.recent).toEqual(['about', 'projects', 'resume'])
  })
})
