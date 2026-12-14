import { expect, test } from '@playwright/test'
import { gotoDesktop, openWidgetCenter } from '../helpers/os'

test.describe('Mobile Widget Dashboard (BUN-059)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await gotoDesktop(page)
  })

  test('opens from the home Widgets shortcut and returns home', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Widgets', exact: true }).click()

    const dashboard = page.getByRole('dialog', { name: 'Widgets' })
    await expect(dashboard).toBeVisible()
    await expect(dashboard.getByRole('heading', { name: 'Widgets' })).toBeVisible()

    await expect(
      page.getByRole('navigation', { name: 'Mobile Dock' }),
    ).toHaveCount(0)

    await expect(dashboard.locator('.os-widget--weather')).toBeVisible()
    await expect(dashboard.locator('.os-widget--world-clock')).toBeVisible()
    await expect(dashboard.locator('.os-widget--calendar')).toBeVisible()
    await expect(dashboard.locator('.os-widget--focus-timer')).toBeVisible()
    await expect(dashboard.locator('.os-widget--system-monitor')).toBeVisible()

    await dashboard.getByRole('button', { name: 'Back to Home' }).click()
    await expect(dashboard).toHaveCount(0)
    await expect(
      page.getByRole('navigation', { name: 'Mobile Dock' }),
    ).toBeVisible()
  })

  test('keeps Control Center reachable after leaving the dashboard', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Widgets', exact: true }).click()
    await page.getByRole('button', { name: 'Back to Home' }).click()

    await page.getByRole('button', { name: 'Open Control Center' }).click()
    await expect(
      page.getByRole('dialog', { name: 'Control Center' }),
    ).toBeVisible()
  })

  test('respects widget visibility preferences', async ({ page }) => {
    await page.evaluate(() => {
      const raw = localStorage.getItem('os-desktop-prefs')
      const prefs = raw ? JSON.parse(raw) : {}
      localStorage.setItem(
        'os-desktop-prefs',
        JSON.stringify({
          ...prefs,
          showSystemMonitorWidget: false,
          showFocusTimerWidget: false,
        }),
      )
    })
    await page.reload()
    await gotoDesktop(page)

    await page.getByRole('button', { name: 'Widgets', exact: true }).click()
    const dashboard = page.getByRole('dialog', { name: 'Widgets' })
    await expect(dashboard.locator('.os-widget--weather')).toBeVisible()
    await expect(dashboard.locator('.os-widget--system-monitor')).toHaveCount(0)
    await expect(dashboard.locator('.os-widget--focus-timer')).toHaveCount(0)
  })

  test('scrolls without horizontal overflow on short phones', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    await gotoDesktop(page)
    await page.getByRole('button', { name: 'Widgets', exact: true }).click()

    const dashboard = page.getByRole('dialog', { name: 'Widgets' })
    await expect(dashboard).toBeVisible()

    const overflow = await page.evaluate(() => {
      const root = document.querySelector('.os-mobile-widgets-root')
      if (!root) return true
      const scroll = root.querySelector('.os-mobile-widgets-scroll')
      if (!(scroll instanceof HTMLElement)) return true
      return (
        document.documentElement.scrollWidth > window.innerWidth + 1 ||
        scroll.scrollWidth > scroll.clientWidth + 1
      )
    })
    expect(overflow).toBe(false)

    await page.locator('.os-mobile-widgets-scroll').evaluate((node) => {
      node.scrollTop = node.scrollHeight
    })
    await expect(dashboard.locator('.os-widget--system-monitor')).toBeVisible()
  })
})

test('keeps the widget header below the status bar', async ({ page }) => {
  for (const size of [
    { width: 360, height: 640 },
    { width: 390, height: 844 },
    { width: 430, height: 932 },
    { width: 768, height: 1024 },
  ]) {
    await page.setViewportSize(size)
    await gotoDesktop(page)
    await page.getByRole('button', { name: 'Widgets', exact: true }).click()
    const metrics = await page.evaluate(() => {
      const status = document.querySelector('.os-mobile-status-bar')?.getBoundingClientRect()
      const header = document.querySelector('.os-mobile-widgets-header')?.getBoundingClientRect()
      if (!status || !header) return null
      return {
        headerTop: header.top,
        statusBottom: status.bottom,
        gap: header.top - status.bottom,
      }
    })
    expect(metrics).not.toBeNull()
    expect(metrics!.headerTop).toBeGreaterThanOrEqual(metrics!.statusBottom - 1)
    expect(metrics!.gap).toBeLessThan(24)
    await page.keyboard.press('Escape')
  }
})

test('grows with the top safe area without a second inset on the header', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await gotoDesktop(page)
  await page.addStyleTag({
    content: '.os-mobile-shell { --mobile-safe-top: 47px !important; }',
  })
  await page.getByRole('button', { name: 'Widgets', exact: true }).click()
  const metrics = await page.evaluate(() => {
    const status = document
      .querySelector('.os-mobile-status-bar')
      ?.getBoundingClientRect()
    const header = document
      .querySelector('.os-mobile-widgets-header')
      ?.getBoundingClientRect()
    if (!status || !header) return null
    return {
      statusHeight: status.height,
      gap: header.top - status.bottom,
    }
  })
  expect(metrics).not.toBeNull()
  expect(metrics!.statusHeight).toBeGreaterThan(70)
  expect(metrics!.gap).toBeGreaterThanOrEqual(-1)
  expect(metrics!.gap).toBeLessThan(24)
})

test.describe('Mobile Widget Dashboard viewports', () => {
  for (const size of [
    { width: 360, height: 640 },
    { width: 375, height: 667 },
    { width: 390, height: 844 },
    { width: 430, height: 932 },
    { width: 768, height: 1024 },
  ] as const) {
    test(`opens cleanly at ${size.width}×${size.height}`, async ({ page }) => {
      await page.setViewportSize(size)
      await gotoDesktop(page)
      await page.getByRole('button', { name: 'Widgets', exact: true }).click()
      const dashboard = page.getByRole('dialog', { name: 'Widgets' })
      await expect(dashboard).toBeVisible()
      await expect(dashboard.locator('.os-widget--weather')).toBeVisible()
      await expect(page.locator('.os-desktop')).toHaveCount(0)
    })
  }

  test('desktop Widget Center remains available at 1440×900', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await gotoDesktop(page)
    await expect(page.locator('.os-mobile-shell')).toHaveCount(0)
    await expect(page.locator('.os-desktop')).toBeVisible()

    await openWidgetCenter(page)
    await expect(page.locator('.widget-center')).toBeVisible()
    await expect(page.locator('.os-mobile-widgets-root')).toHaveCount(0)
  })
})
