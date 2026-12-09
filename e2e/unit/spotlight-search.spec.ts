import { expect, test } from '@playwright/test'
import {
  createEmptySpotlightStore,
  getSearchCatalog,
  groupSearchResults,
  normalizeSearchQuery,
  rankSearchResults,
  sanitizeSpotlightStore,
  SPOTLIGHT_HISTORY_LIMIT,
} from '../../src/os/search'

test.describe('Spotlight search ranking', () => {
  test('matches apps, projects, navigation, and actions case-insensitively', () => {
    const catalog = getSearchCatalog()
    const apps = rankSearchResults(catalog, 'about me')
    expect(apps.some((item) => item.id === 'app:about')).toBeTruthy()
    expect(apps[0]?.title).toBe('About Me')
    expect(apps[0]?.matchKind).toBe('exact')

    const projects = rankSearchResults(catalog, 'rean')
    expect(projects.some((item) => item.category === 'project')).toBeTruthy()

    const nav = rankSearchResults(catalog, 'education')
    expect(nav.some((item) => item.id === 'nav:education')).toBeTruthy()

    const actions = rankSearchResults(catalog, 'dark mode')
    expect(actions.some((item) => item.id === 'action:theme-dark')).toBeTruthy()

    const mission = rankSearchResults(catalog, 'mission control')
    expect(
      mission.some((item) => item.id === 'action:mission-control'),
    ).toBeTruthy()
  })

  test('normalizes whitespace and ranks exact titles above partials', () => {
    expect(normalizeSearchQuery('  Dark   Mode ')).toBe('dark mode')
    const catalog = getSearchCatalog()
    const ranked = rankSearchResults(catalog, 'Contact')
    expect(ranked[0]?.matchKind).toBe('exact')
    const partial = ranked.find((item) => item.matchKind === 'partial')
    if (partial) {
      expect(ranked[0]!.score).toBeGreaterThan(partial.score)
    }
  })

  test('groups results and omits top hits from later category lists', () => {
    const catalog = getSearchCatalog()
    const grouped = groupSearchResults(rankSearchResults(catalog, 'settings'))
    expect(grouped.flat.length).toBeGreaterThan(0)
    expect(grouped.top.length).toBeLessThanOrEqual(3)
    for (const item of grouped.applications) {
      expect(grouped.top.some((top) => top.id === item.id)).toBeFalsy()
    }
  })
})

test.describe('Spotlight history store', () => {
  test('sanitizes malformed payloads and dedupes case-insensitively', () => {
    expect(sanitizeSpotlightStore(null)).toEqual(createEmptySpotlightStore())
    expect(
      sanitizeSpotlightStore({ version: 1, recent: [{ query: '  ' }] }),
    ).toEqual(createEmptySpotlightStore())

    const many = Array.from({ length: SPOTLIGHT_HISTORY_LIMIT + 5 }, (_, i) => ({
      query: `Query ${i}`,
      at: `2024-01-${String(i + 1).padStart(2, '0')}T00:00:00.000Z`,
    }))

    const store = sanitizeSpotlightStore({
      version: 1,
      recent: [
        { query: 'About', at: '2024-01-01T00:00:00.000Z' },
        { query: 'about', at: '2024-01-02T00:00:00.000Z' },
        { query: 'Projects', at: '2024-01-03T00:00:00.000Z' },
        ...many,
      ],
    })

    expect(store.recent[0]?.query).toBe('About')
    expect(store.recent.some((entry) => entry.query === 'about')).toBeFalsy()
    expect(store.recent.length).toBeLessThanOrEqual(SPOTLIGHT_HISTORY_LIMIT)
  })
})
