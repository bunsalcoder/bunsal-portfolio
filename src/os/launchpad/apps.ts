import { APPS, type AppMeta } from '../apps'
import {
  getSearchCatalog,
  normalizeSearchQuery,
  rankSearchResults,
} from '../search'
import type { AppId } from '../types'
import {
  appMatchesLaunchpadCategory,
  getLaunchpadCategoryForApp,
} from './categories'
import type { LaunchpadCategoryId } from './types'

/** Visible launchable apps from the shared APPS registry (no duplicates). */
export function getLaunchpadApps(): AppMeta[] {
  const seen = new Set<AppId>()
  const apps: AppMeta[] = []
  for (const app of APPS) {
    if (seen.has(app.id)) continue
    seen.add(app.id)
    apps.push(app)
  }
  return apps
}

/**
 * Filter Launchpad apps with Spotlight application ranking when searching,
 * otherwise by category. Empty query + All returns the full registry order.
 */
export function filterLaunchpadApps(
  category: LaunchpadCategoryId,
  rawQuery: string,
): AppMeta[] {
  const apps = getLaunchpadApps()
  const query = normalizeSearchQuery(rawQuery)

  if (query) {
    const catalog = getSearchCatalog().filter(
      (item) => item.category === 'application',
    )
    const ranked = rankSearchResults(catalog, query)
    const byId = new Map(apps.map((app) => [app.id, app]))
    const matched: AppMeta[] = []
    for (const item of ranked) {
      if (item.target.kind !== 'app') continue
      const app = byId.get(item.target.appId)
      if (!app) continue
      if (!appMatchesLaunchpadCategory(app.id, category)) continue
      matched.push(app)
    }
    return matched
  }

  return apps.filter((app) => appMatchesLaunchpadCategory(app.id, category))
}

export function resolveRecentApps(
  recentIds: readonly AppId[],
  available: readonly AppMeta[],
): AppMeta[] {
  const byId = new Map(available.map((app) => [app.id, app]))
  const out: AppMeta[] = []
  const seen = new Set<AppId>()
  for (const id of recentIds) {
    if (seen.has(id)) continue
    const app = byId.get(id)
    if (!app) continue
    seen.add(id)
    out.push(app)
  }
  return out
}

export { getLaunchpadCategoryForApp, normalizeSearchQuery }
