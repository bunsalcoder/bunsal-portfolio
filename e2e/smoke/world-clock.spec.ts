import { expect, test } from '@playwright/test'
import {
  gotoDesktop,
  hasUnexpectedHorizontalOverflow,
  openApp,
  openWidgetCenter,
  setTheme,
} from '../helpers/os'

test.describe('World Clock widget', () => {
  test('shows default cities with live local times', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--world-clock')
    await expect(widget).toBeVisible()
    await expect(widget.getByText('World Clock')).toBeVisible()
    await expect(widget.getByText('Phnom Penh')).toBeVisible()
    await expect(widget.getByText('London')).toBeVisible()
    await expect(widget.getByText('New York')).toBeVisible()
    await expect(widget.locator('.world-clock-row').first()).toBeVisible()
    await expect(
      widget.locator('.world-clock-row .tabular-nums').first(),
    ).toHaveText(/\d{1,2}:\d{2}/)
  })

  test('adds, dedupes, removes, and persists cities', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--world-clock')
    await widget.getByRole('button', { name: 'Cities' }).click()
    const manager = page.getByRole('dialog', {
      name: 'Manage world clock cities',
    })
    await expect(manager).toBeVisible()

    await manager.getByLabel('Search city or timezone').fill('Paris')
    const parisResult = manager.getByRole('button', { name: /Paris/i })
    await expect(parisResult).toBeVisible()
    await parisResult.click()
    const removeParis = manager.getByRole('button', { name: 'Remove Paris' })
    await removeParis.scrollIntoViewIfNeeded()
    await expect(removeParis).toBeVisible()

    await manager.getByLabel('Search city or timezone').fill('Boston')
    const boston = manager.getByRole('button', { name: /Boston/i })
    await expect(boston).toBeVisible()
    await expect(boston).toBeDisabled()

    await removeParis.click()
    await expect(
      manager.getByRole('button', { name: 'Remove Paris' }),
    ).toHaveCount(0)

    await manager.getByLabel('Search city or timezone').fill('Sydney')
    await manager.getByRole('button', { name: /Sydney/i }).click()
    const removeSydney = manager.getByRole('button', { name: 'Remove Sydney' })
    await removeSydney.scrollIntoViewIfNeeded()
    await expect(removeSydney).toBeVisible()

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    const restored = page.locator('.os-widget--world-clock')
    await restored.getByRole('button', { name: 'Cities' }).click()
    const restoredManager = page.getByRole('dialog', {
      name: 'Manage world clock cities',
    })
    const restoredSydney = restoredManager.getByRole('button', {
      name: 'Remove Sydney',
    })
    await restoredSydney.scrollIntoViewIfNeeded()
    await expect(restoredSydney).toBeVisible()
    await expect(
      restoredManager.getByRole('button', { name: 'Remove Paris' }),
    ).toHaveCount(0)
  })

  test('expands details and toggles from System Settings', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--world-clock')
    await widget.locator('.world-clock-body').click()
    const detail = page.getByRole('dialog', { name: 'World Clock details' })
    await expect(detail).toBeVisible()
    await expect(detail.getByText('Tokyo')).toBeVisible()
    await expect(detail.getByText(/UTC\+/).first()).toBeVisible()

    const settings = await openApp(page, 'appearance')
    await settings.getByRole('button', { name: 'Widgets' }).click()
    const worldClockToggle = settings.getByRole('switch', {
      name: 'World Clock widget',
    })
    await worldClockToggle.click()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--world-clock')).toHaveCount(0)
    await page.keyboard.press('Escape')

    await worldClockToggle.click()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--world-clock')).toBeVisible()
  })

  test('remains readable in light and dark themes', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--world-clock')
    await expect(widget).toBeVisible()

    await setTheme(page, 'light')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--world-clock')).toBeVisible()
    await expect(
      page.locator('.os-widget--world-clock').getByText('Phnom Penh'),
    ).toBeVisible()

    await setTheme(page, 'dark')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--world-clock')).toBeVisible()
  })

  test('keeps a compact responsive layout without H-overflow', async ({
    page,
  }) => {
    // Widget Center is desktop chrome; mobile uses the dedicated OS shell.
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(viewport)
      await gotoDesktop(page)
      await openWidgetCenter(page)
      await expect(page.locator('.os-widget--world-clock')).toBeVisible()
      expect(await hasUnexpectedHorizontalOverflow(page)).toBe(false)
    }
  })
})
