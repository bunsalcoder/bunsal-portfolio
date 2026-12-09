import { expect, test } from '@playwright/test'
import { seedSystemMonitorWidgetVisible } from '../helpers/systemMonitor'
import {
  gotoDesktop,
  hasUnexpectedHorizontalOverflow,
  openApp,
  openWidgetCenter,
  setTheme,
} from '../helpers/os'

test.describe('System Monitor widget', () => {
  test.beforeEach(async ({ page }) => {
    await seedSystemMonitorWidgetVisible(page)
  })

  test('shows compact runtime summary with honest online status', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--system-monitor')
    await expect(widget).toBeVisible()
    await expect(widget.getByText('System')).toBeVisible()
    await expect(widget.getByText('Browser runtime')).toBeVisible()
    await expect(widget.getByText(/Uptime/i)).toBeVisible()
    await expect(widget.getByText(/Online|Offline/)).toBeVisible()
    await expect(widget.getByText('Simulated')).toHaveCount(0)
    await expect(widget.getByText(/CPU/i)).toHaveCount(0)
  })

  test('expands detail sections for runtime, memory, network, and environment', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--system-monitor')
    await widget.getByRole('button', { name: 'Details', exact: true }).click()

    const detail = page.getByRole('dialog', { name: 'System Monitor details' })
    await expect(detail).toBeVisible()
    await expect(detail.getByRole('heading', { name: 'Runtime' })).toBeVisible()
    await expect(detail.getByText('Page uptime', { exact: true })).toBeVisible()
    await expect(detail.getByText('Visibility', { exact: true })).toBeVisible()
    await expect(detail.getByRole('heading', { name: 'Memory' })).toBeVisible()
    await expect(
      detail.getByText(/Browser JavaScript heap|performance\.memory|Heap values/),
    ).toBeVisible()
    await expect(detail.getByRole('heading', { name: 'Network' })).toBeVisible()
    await expect(
      detail.getByText('Effective type', { exact: true }),
    ).toBeVisible()
    await expect(
      detail.getByRole('heading', { name: 'Browser environment' }),
    ).toBeVisible()
    await expect(detail.getByText('Viewport', { exact: true })).toBeVisible()
    await expect(detail.getByText('Pixel ratio', { exact: true })).toBeVisible()
  })

  test('reacts to offline/online events without fabricated metrics', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--system-monitor')
    await expect(widget.getByText('Online')).toBeVisible()

    await page.context().setOffline(true)
    await expect(widget.getByText('Offline')).toBeVisible()

    await page.context().setOffline(false)
    await expect(widget.getByText('Online')).toBeVisible()
  })

  test('persists visibility toggle from System Settings', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--system-monitor')).toBeVisible()

    const settings = await openApp(page, 'appearance')
    await settings.getByRole('button', { name: 'Widgets' }).click()
    const toggle = settings.getByRole('switch', {
      name: 'System Monitor widget',
    })
    await toggle.click()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--system-monitor')).toHaveCount(0)
    await page.keyboard.press('Escape')

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--system-monitor')).toHaveCount(0)
    await page.keyboard.press('Escape')

    const settingsAgain = await openApp(page, 'appearance')
    await settingsAgain.getByRole('button', { name: 'Widgets' }).click()
    await settingsAgain
      .getByRole('switch', { name: 'System Monitor widget' })
      .click()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--system-monitor')).toBeVisible()
  })

  test('remains readable in light and dark themes', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--system-monitor')).toBeVisible()

    await setTheme(page, 'light')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--system-monitor')).toBeVisible()
    await expect(
      page.locator('.os-widget--system-monitor').getByText('Browser runtime'),
    ).toBeVisible()

    await setTheme(page, 'dark')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--system-monitor')).toBeVisible()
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
      await expect(page.locator('.os-widget--system-monitor')).toBeVisible()
      expect(await hasUnexpectedHorizontalOverflow(page)).toBe(false)
    }
  })
})
