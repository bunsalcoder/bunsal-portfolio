import { expect, test } from '@playwright/test'
import { gotoDesktop, openApp, openMobileApp } from '../helpers/os'

test.describe('Mobile OS shell (BUN-052)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await gotoDesktop(page)
  })

  test('home screen shows greeting, app grid, and mobile dock', async ({
    page,
  }) => {
    await expect(page.getByLabel('Greeting')).toContainText("Hello, I'm Bunsal")
    await expect(
      page.getByRole('list', { name: 'Applications' }),
    ).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Mobile Dock' }),
    ).toBeVisible()
    await expect(page.locator('.os-desktop')).toHaveCount(0)
    await expect(
      page.getByRole('navigation', { name: 'Dock', exact: true }),
    ).toHaveCount(0)
  })

  test('opens apps full-screen and returns home without desktop window chrome', async ({
    page,
  }) => {
    await openMobileApp(page, 'projects')
    await expect(
      page.getByRole('button', { name: 'Home', exact: true }),
    ).toBeVisible()
    await expect(page.locator('.os-window')).toHaveCount(0)
    await expect(page.locator('.traffic-btn')).toHaveCount(0)

    await page.getByRole('button', { name: 'Home', exact: true }).click()
    await expect(
      page.getByRole('navigation', { name: 'Mobile Dock' }),
    ).toBeVisible()
    await expect(page.locator('[data-os-mobile-app="projects"]')).toHaveAttribute(
      'data-minimized',
      'true',
    )
  })

  test('preserves app state when switching via App Switcher', async ({
    page,
  }) => {
    await openMobileApp(page, 'about')
    await page.getByRole('button', { name: 'App Switcher' }).click()
    const switcher = page.getByRole('dialog', { name: 'App Switcher' })
    await expect(switcher).toBeVisible()
    await switcher.getByRole('button', { name: 'Home' }).click()
    await expect(
      page.getByRole('navigation', { name: 'Mobile Dock' }),
    ).toBeVisible()

    await openMobileApp(page, 'projects')
    await page.getByRole('button', { name: 'App Switcher' }).click()
    await page.getByRole('button', { name: 'Open About Me' }).click()
    await expect(page.locator('[data-os-mobile-app="about"]')).toBeVisible()
    await expect(page.locator('[data-os-mobile-app="about"]')).toHaveAttribute(
      'data-active',
      'true',
    )
  })

  test('Control Center toggles theme and opens Settings detail', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Open Control Center' }).click()
    const cc = page.getByRole('dialog', { name: 'Control Center' })
    await expect(cc).toBeVisible()

    await cc.getByRole('button', { name: 'Light', exact: true }).click()
    await expect(page.locator('html')).not.toHaveClass(/dark/)

    await cc.getByRole('button', { name: 'Settings' }).click()
    await expect(page.locator('[data-os-mobile-app="appearance"]')).toBeVisible()
    await expect(
      page.getByRole('heading', { name: 'Appearance', level: 1 }),
    ).toBeVisible()
  })

  test('Settings list navigates to categories and back', async ({ page }) => {
    await openMobileApp(page, 'appearance')
    await expect(
      page.getByRole('heading', { name: 'Settings', level: 1 }),
    ).toBeVisible()
    await page
      .getByRole('navigation', { name: 'Settings categories' })
      .getByRole('button', { name: /Wallpaper/ })
      .click()
    await expect(
      page.getByRole('heading', { name: 'Wallpaper', level: 1 }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Back to settings' }).click()
    await expect(
      page.getByRole('navigation', { name: 'Settings categories' }),
    ).toBeVisible()
  })

  test('hides Keyboard settings on mobile (BUN-060)', async ({ page }) => {
    const viewports = [
      { width: 360, height: 640 },
      { width: 390, height: 844 },
      { width: 430, height: 932 },
    ] as const

    for (const viewport of viewports) {
      await page.setViewportSize(viewport)
      await gotoDesktop(page)
      await openMobileApp(page, 'appearance')

      const categories = page.getByRole('navigation', {
        name: 'Settings categories',
      })
      await expect(categories).toBeVisible()
      await expect(categories.getByRole('button', { name: /Keyboard/ })).toHaveCount(
        0,
      )
      await expect(
        page.getByText(/OS_SHORTCUTS|Alt \+ Tab|Ctrl \+ Alt \+ Tab/i),
      ).toHaveCount(0)

      await page.getByRole('button', { name: 'Home', exact: true }).click()
    }
  })

  test('keeps Keyboard settings on desktop (BUN-060)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await gotoDesktop(page)

    const settings = await openApp(page, 'appearance')
    await settings
      .getByRole('navigation', { name: 'Settings categories' })
      .getByRole('button', { name: /Keyboard/ })
      .click()
    await expect(
      settings.getByRole('heading', { name: 'Keyboard', level: 3 }),
    ).toBeVisible()
    await expect(settings.getByText('Registered').first()).toBeVisible()
  })

  test('desktop shell remains available at desktop viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await gotoDesktop(page)
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(page.locator('.os-mobile-shell')).toHaveCount(0)
    await expect(
      page.getByRole('navigation', { name: 'Dock', exact: true }),
    ).toBeVisible()
  })
})
