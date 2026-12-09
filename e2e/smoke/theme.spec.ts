import { expect, test } from '@playwright/test'
import { gotoDesktop, openApp, setTheme } from '../helpers/os'

test.describe('Theme switching', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
  })

  test('applies light and dark themes to the desktop and open apps', async ({
    page,
  }) => {
    const about = await openApp(page, 'about')

    await setTheme(page, 'light')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(about).toBeVisible()

    const lightBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
    )

    await setTheme(page, 'dark')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(about).toBeVisible()

    const darkBg = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
    )

    expect(lightBg.length).toBeGreaterThan(0)
    expect(darkBg.length).toBeGreaterThan(0)
    expect(darkBg).not.toEqual(lightBg)
  })
})
