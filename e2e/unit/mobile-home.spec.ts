import { expect, test } from '@playwright/test'
import { APPS, SIDE_NAV_ORDER } from '../../src/os/apps'
import {
  filterMobileLibraryApps,
  groupMobileLibraryApps,
  listMobileLibraryApps,
  MOBILE_APP_LIBRARY_ORDER,
  MOBILE_DOCK_APPS,
  MOBILE_HOME_APPS,
  mobileDockAppsForWidth,
} from '../../src/os/mobileApps'

test.describe('Mobile home / library catalog (BUN-054)', () => {
  test('home and library stay synchronized with the application registry', () => {
    expect([...MOBILE_APP_LIBRARY_ORDER]).toEqual([...SIDE_NAV_ORDER])
    expect(listMobileLibraryApps()).toEqual([...SIDE_NAV_ORDER])

    for (const id of MOBILE_HOME_APPS) {
      expect(APPS.some((app) => app.id === id)).toBeTruthy()
    }
    for (const id of MOBILE_DOCK_APPS) {
      expect(MOBILE_HOME_APPS.includes(id)).toBeTruthy()
    }
  })

  test('groups library apps using existing Launchpad categories', () => {
    const groups = groupMobileLibraryApps(listMobileLibraryApps())
    expect(groups.map((group) => group.id)).toEqual(['portfolio', 'system'])
    expect(groups.find((group) => group.id === 'system')?.apps).toEqual([
      'appearance',
    ])
    expect(
      groups.find((group) => group.id === 'portfolio')?.apps.includes('about'),
    ).toBeTruthy()
  })

  test('filters library apps by title and short label', () => {
    const apps = listMobileLibraryApps()
    expect(filterMobileLibraryApps(apps, 'tech').map((id) => id)).toEqual([
      'skills',
    ])
    expect(filterMobileLibraryApps(apps, 'Settings')).toEqual(['appearance'])
    expect(filterMobileLibraryApps(apps, 'zzzz-missing')).toEqual([])
    expect(filterMobileLibraryApps(apps, '  ')).toEqual([...apps])
  })

  test('trims dock apps intentionally on narrow widths', () => {
    expect(mobileDockAppsForWidth(320)).toEqual(['about', 'projects'])
    expect(mobileDockAppsForWidth(380)).toEqual([
      'about',
      'projects',
      'experience',
    ])
    expect(mobileDockAppsForWidth(430)).toEqual([...MOBILE_DOCK_APPS])
  })
})
