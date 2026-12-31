import { expect, test, type Page } from '@playwright/test'
import { attachDiagnostics, gotoDesktop, openApp } from '../helpers/os'

async function openWallpaperSettings(page: Page) {
  const settings = await openApp(page, 'appearance')
  await settings.getByRole('button', { name: 'Wallpaper' }).click()
  await expect(
    settings.getByRole('heading', { name: 'Wallpaper' }),
  ).toBeVisible()
  return settings
}

test.describe('Wallpaper selection', () => {
  test('fresh visit defaults to Sky Dragon Day', async ({ page }) => {
    const diagnostics = attachDiagnostics(page)

    await page.goto('/?view=os')
    await page.evaluate(() => {
      try {
        localStorage.removeItem('os-desktop-prefs')
        localStorage.removeItem('os-theme-pref')
        localStorage.removeItem('theme')
      } catch {
        // Ignore quota / private-mode failures in smoke setup.
      }
    })
    await gotoDesktop(page)

    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await expect(page.locator('html')).toHaveAttribute(
      'data-wallpaper',
      'photo-sky-dragon-light',
    )
    await expect(page.locator('html')).toHaveAttribute(
      'data-wallpaper-kind',
      'photo',
    )

    const storedTheme = await page.evaluate(() =>
      localStorage.getItem('os-theme-pref'),
    )
    // Preference may be written after first paint; resolved theme stays light.
    expect(storedTheme === null || storedTheme === 'light').toBe(true)

    diagnostics.assertClean()
  })

  test('preserves existing saved wallpaper and theme preferences', async ({
    page,
  }) => {
    const diagnostics = attachDiagnostics(page)

    await page.addInitScript(() => {
      try {
        localStorage.setItem('os-theme-pref', 'dark')
        localStorage.setItem('theme', 'dark')
        localStorage.setItem(
          'os-desktop-prefs',
          JSON.stringify({
            wallpaperId: 'live-midnight-flow',
            showDesktopShortcuts: true,
            showWidgets: true,
            showGreeting: true,
            showProfileWidget: true,
            showWeatherWidget: true,
            dockVisible: true,
            dockIconSize: 48,
            dockMagnification: true,
            reduceMotion: false,
            desktopIconSize: 'md',
            windowAnimations: true,
          }),
        )
      } catch {
        // Ignore quota / private-mode failures in smoke setup.
      }
    })

    await page.goto('/?view=os')
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.locator('html')).toHaveAttribute(
      'data-wallpaper',
      'live-midnight-flow',
    )

    const stored = await page.evaluate(() =>
      localStorage.getItem('os-desktop-prefs'),
    )
    expect(stored).toContain('live-midnight-flow')
    expect(stored).not.toContain('live-celestial-dragon')

    diagnostics.assertClean()
  })

  test.describe('live wallpapers', () => {
    test.use({ reducedMotion: 'no-preference' })

    test('selects a live wallpaper and plays muted looping video', async ({
      page,
    }) => {
      const diagnostics = attachDiagnostics(page)

      await page.goto('/?view=os')
      await page.evaluate(() => {
        try {
          localStorage.removeItem('os-desktop-prefs')
          localStorage.setItem('os-theme-pref', 'dark')
        } catch {
          // Ignore quota / private-mode failures in smoke setup.
        }
      })
      await gotoDesktop(page)

      const settings = await openWallpaperSettings(page)

      const live = settings.getByRole('button', {
        name: 'Use Midnight Flow wallpaper',
      })
      await live.click()
      await expect(live).toHaveAttribute('aria-pressed', 'true')

      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper',
        'live-midnight-flow',
      )
      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper-kind',
        'live',
      )

      const video = page.locator('.os-layer-wallpaper .os-wallpaper-live')
      await expect(video).toBeVisible()
      await expect(
        page.locator('.os-layer-wallpaper .os-wallpaper-live-veil'),
      ).toBeVisible()

      await expect(video).toHaveJSProperty('muted', true)
      await expect(video).toHaveJSProperty('loop', true)

      const sources = await video.locator('source').evaluateAll((nodes) =>
        nodes.map((node) => (node as HTMLSourceElement).src),
      )
      expect(
        sources.some((src) =>
          src.includes('/wallpapers/live/midnight-flow.webm'),
        ),
      ).toBe(true)
      expect(
        sources.some((src) =>
          src.includes('/wallpapers/live/midnight-flow.mp4'),
        ),
      ).toBe(true)

      const stored = await page.evaluate(() =>
        localStorage.getItem('os-desktop-prefs'),
      )
      expect(stored).toContain('live-midnight-flow')

      diagnostics.assertClean()
    })

    test('theme toggle swaps live wallpapers within the Flow couple', async ({
      page,
    }) => {
      const diagnostics = attachDiagnostics(page)

      await page.goto('/?view=os')
      await page.evaluate(() => {
        try {
          localStorage.removeItem('os-desktop-prefs')
          localStorage.setItem('os-theme-pref', 'dark')
        } catch {
          // Ignore quota / private-mode failures in smoke setup.
        }
      })
      await gotoDesktop(page)

      const settings = await openWallpaperSettings(page)
      await settings
        .getByRole('button', { name: 'Use Midnight Flow wallpaper' })
        .click()

      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper',
        'live-midnight-flow',
      )
      await expect(
        page.locator('.os-layer-wallpaper .os-wallpaper-live'),
      ).toBeVisible()

      await page.getByRole('button', { name: /Mode$/ }).click()
      await page.getByRole('button', { name: /^light$/i }).click()

      await expect(page.locator('html')).not.toHaveClass(/dark/)
      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper',
        'live-aurora-mist',
      )

      const aurora = page.locator('.os-layer-wallpaper .os-wallpaper-live')
      await expect(aurora).toBeVisible()
      const sources = await aurora.locator('source').evaluateAll((nodes) =>
        nodes.map((node) => (node as HTMLSourceElement).src),
      )
      expect(
        sources.some((src) =>
          src.includes('/wallpapers/live/aurora-mist.webm'),
        ),
      ).toBe(true)

      await page.getByRole('button', { name: /Mode$/ }).click()
      await page.getByRole('button', { name: /^dark$/i }).click()
      await expect(page.locator('html')).toHaveClass(/dark/)
      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper',
        'live-midnight-flow',
      )

      diagnostics.assertClean()
    })

    test('dragon couple stays paired across theme toggle', async ({ page }) => {
      const diagnostics = attachDiagnostics(page)

      await page.goto('/?view=os')
      await page.evaluate(() => {
        try {
          localStorage.setItem(
            'os-desktop-prefs',
            JSON.stringify({ wallpaperId: 'live-azure-dragon' }),
          )
          localStorage.setItem('os-theme-pref', 'dark')
        } catch {
          // Ignore quota / private-mode failures in smoke setup.
        }
      })
      await gotoDesktop(page)

      // Explicit Azure Dragon selection stays paired across theme toggle.
      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper',
        'live-azure-dragon',
      )

      await page.getByRole('button', { name: /Mode$/ }).click()
      await page.getByRole('button', { name: /^light$/i }).click()

      await expect(page.locator('html')).not.toHaveClass(/dark/)
      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper',
        'live-celestial-dragon',
      )

      const celestial = page.locator('.os-layer-wallpaper .os-wallpaper-live')
      await expect(celestial).toBeVisible()
      const sources = await celestial.locator('source').evaluateAll((nodes) =>
        nodes.map((node) => (node as HTMLSourceElement).src),
      )
      expect(
        sources.some((src) =>
          src.includes('/wallpapers/live/celestial-dragon.webm'),
        ),
      ).toBe(true)

      await page.getByRole('button', { name: /Mode$/ }).click()
      await page.getByRole('button', { name: /^dark$/i }).click()
      await expect(page.locator('html')).toHaveClass(/dark/)
      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper',
        'live-azure-dragon',
      )

      diagnostics.assertClean()
    })

    test('falls back safely from an invalid stored wallpaper id', async ({
      page,
    }) => {
      await page.addInitScript(() => {
        try {
          localStorage.setItem('os-theme-pref', 'dark')
          localStorage.setItem(
            'os-desktop-prefs',
            JSON.stringify({
              wallpaperId: 'sonoma-dusk',
              showDesktopShortcuts: true,
              showWidgets: true,
              showGreeting: true,
              showProfileWidget: true,
              showWeatherWidget: true,
              dockVisible: true,
              dockIconSize: 48,
              dockMagnification: true,
              reduceMotion: false,
              desktopIconSize: 'md',
              windowAnimations: true,
            }),
          )
        } catch {
          // Ignore quota / private-mode failures in smoke setup.
        }
      })

      await page.goto('/?view=os')
      await expect(page.locator('.os-desktop')).toBeVisible()
      // Invalid id → default Sky Dragon, then alignLiveWallpaper → dark variant.
      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper',
        'photo-sky-dragon',
      )
      await expect(page.locator('html')).toHaveAttribute(
        'data-wallpaper-kind',
        'photo',
      )
      await expect(page.locator('.os-layer-wallpaper .os-wallpaper-photo').first()).toBeVisible()
    })
  })
})
