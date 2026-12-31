import { expect, test } from '@playwright/test'
import {
  DESKTOP_SHORTCUT_ICON_PX,
  FONT_PAIRING,
  ICON_APP,
  ICON_UI,
  MOBILE_SHELL,
} from '../../src/os/designTokens'
import { APPS, DOCK_ITEMS } from '../../src/os/apps'
import {
  DEFAULT_WALLPAPER,
  LIVE_WALLPAPER_BY_THEME,
  getLiveWallpaperForTheme,
} from '../../src/os/wallpapers'
import { DEFAULT_DESKTOP_PREFERENCES } from '../../src/os/types'

test.describe('Icon system tokens', () => {
  test('defines stable UI and app icon size tiers', () => {
    expect(ICON_UI).toEqual({ xs: 10, sm: 12, md: 14, lg: 16 })
    expect(ICON_APP.inline).toBe(18)
    expect(ICON_APP.list).toBe(28)
    expect(ICON_APP.dock).toBe(48)
    expect(ICON_APP.home).toBe(56)
    expect(DESKTOP_SHORTCUT_ICON_PX.lg).toBe(ICON_APP.desktopLg)
    expect(MOBILE_SHELL.homeIcon).toBe(ICON_APP.home)
    expect(MOBILE_SHELL.dockIcon).toBe(ICON_APP.dock - 4)
  })

  test('defines typography pairing roles', () => {
    expect(FONT_PAIRING.sans).toBe('DM Sans')
    expect(FONT_PAIRING.display).toBe(FONT_PAIRING.sans)
    expect(FONT_PAIRING.mono).toBe(FONT_PAIRING.sans)
    expect(FONT_PAIRING.signature).toBe('Caveat')
  })

  test('app registry uses macIcon as the sole app identity field', () => {
    for (const app of APPS) {
      expect(app.macIcon).toBeTruthy()
      expect(
        Object.prototype.hasOwnProperty.call(app, 'icon'),
        `${app.id} should not retain unused FA AppMeta.icon`,
      ).toBe(false)
    }

    const dockKinds = new Set(DOCK_ITEMS.map((item) => item.macIcon))
    for (const app of APPS) {
      if (app.id === 'appearance') {
        expect(dockKinds.has('settings')).toBe(true)
      } else {
        expect(dockKinds.has(app.macIcon)).toBe(true)
      }
    }
  })
})

test.describe('Fresh wallpaper defaults', () => {
  test('defaults to Sky Dragon Day couple', () => {
    expect(DEFAULT_WALLPAPER).toBe('photo-sky-dragon-light')
    expect(DEFAULT_DESKTOP_PREFERENCES.wallpaperId).toBe(
      'photo-sky-dragon-light',
    )
    expect(LIVE_WALLPAPER_BY_THEME.light).toBe('photo-sky-dragon-light')
    expect(LIVE_WALLPAPER_BY_THEME.dark).toBe('photo-sky-dragon')
    expect(getLiveWallpaperForTheme('light')).toBe('photo-sky-dragon-light')
    expect(getLiveWallpaperForTheme('dark')).toBe('photo-sky-dragon')
    expect(
      getLiveWallpaperForTheme('light', 'live-midnight-flow'),
    ).toBe('live-aurora-mist')
  })
})
