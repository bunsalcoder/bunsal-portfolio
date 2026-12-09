import { expect, test } from '@playwright/test'
import {
  APP_LABELS,
  appWindow,
  gotoDesktop,
  openNotificationCenter,
  openWidgetCenter,
  setTheme,
} from '../helpers/os'

async function openLaunchpad(page: import('@playwright/test').Page) {
  const dock = page.getByRole('navigation', { name: 'Dock' })
  await dock.getByRole('button', { name: 'Launchpad', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Launchpad' })
  await expect(dialog).toBeVisible()
  return dialog
}

test.describe('Launchpad launcher', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
    // Clear after load — avoid addInitScript, which also runs on same-origin
    // iframe navigations (e.g. Resume PDF) and would wipe recent history.
    await page.evaluate(() => {
      try {
        localStorage.removeItem('os-launchpad')
      } catch {
        // Ignore storage failures in smoke setup.
      }
    })
  })

  test('opens from Dock, closes with Escape and outside click', async ({
    page,
  }) => {
    const dialog = await openLaunchpad(page)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)

    await openLaunchpad(page)
    await page.locator('.os-launchpad-root').click({ position: { x: 8, y: 8 } })
    await expect(page.getByRole('dialog', { name: 'Launchpad' })).toHaveCount(0)
  })

  test('toggles from Dock and launches a registered application', async ({
    page,
  }) => {
    const dock = page.getByRole('navigation', { name: 'Dock' })
    const toggle = dock.getByRole('button', { name: 'Launchpad', exact: true })
    await toggle.click()
    const dialog = page.getByRole('dialog', { name: 'Launchpad' })
    await expect(dialog).toBeVisible()
    await toggle.click()
    await expect(dialog).toHaveCount(0)

    await openLaunchpad(page)
    await page
      .getByRole('option', { name: APP_LABELS.about, exact: true })
      .click()
    await expect(page.getByRole('dialog', { name: 'Launchpad' })).toHaveCount(0)
    await expect(appWindow(page, APP_LABELS.about)).toBeVisible()
  })

  test('searches, filters categories, and shows recently used', async ({
    page,
  }) => {
    const dialog = await openLaunchpad(page)
    const input = page.getByPlaceholder('Search applications')
    await input.fill('Contact')
    await expect(
      dialog.getByRole('option', { name: APP_LABELS.contact, exact: true }),
    ).toBeVisible()
    await expect(
      dialog.getByRole('option', { name: APP_LABELS.about, exact: true }),
    ).toHaveCount(0)

    await page.getByRole('button', { name: 'Clear search' }).click()
    await expect(input).toHaveValue('')

    await page.getByRole('button', { name: 'System', exact: true }).click()
    await expect(
      dialog.getByRole('option', { name: APP_LABELS.appearance, exact: true }),
    ).toBeVisible()
    await expect(
      dialog.getByRole('option', { name: APP_LABELS.projects, exact: true }),
    ).toHaveCount(0)

    await page.getByRole('button', { name: 'All', exact: true }).click()
    await dialog
      .getByRole('option', { name: APP_LABELS.resume, exact: true })
      .click()
    await expect(appWindow(page, APP_LABELS.resume)).toBeVisible()
    await expect
      .poll(async () =>
        page.evaluate(() => {
          try {
            const raw = localStorage.getItem('os-launchpad')
            if (!raw) return []
            const parsed = JSON.parse(raw) as { recent?: string[] }
            return parsed.recent ?? []
          } catch {
            return []
          }
        }),
      )
      .toContain('resume')

    await openLaunchpad(page)
    const recent = page.getByRole('region', {
      name: 'Recently used applications',
    })
    await expect(recent).toBeVisible()
    await expect(recent.getByText('Resume', { exact: true })).toBeVisible()
  })

  test('keyboard navigation launches the selected application', async ({
    page,
  }) => {
    await openLaunchpad(page)
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog', { name: 'Launchpad' })).toHaveCount(0)
    await expect(page.locator('.os-window:visible').first()).toBeVisible()
  })

  test('preserves Spotlight and shell panels', async ({ page }) => {
    await openLaunchpad(page)
    await page.keyboard.press('Control+KeyK')
    await expect(page.getByRole('dialog', { name: 'Launchpad' })).toHaveCount(0)
    const spotlight = page.getByRole('dialog', { name: 'Spotlight Search' })
    await expect(spotlight).toBeVisible()
    await page.keyboard.press('Escape')

    await openWidgetCenter(page)
    await page.keyboard.press('Escape')
    await openNotificationCenter(page)
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: 'Control Center', exact: true }).click()
    await expect(page.locator('.control-center')).toBeVisible()
  })

  test('supports light and dark Launchpad surfaces', async ({ page }) => {
    await setTheme(page, 'dark')
    await openLaunchpad(page)
    await expect(page.locator('.os-launchpad-panel')).toBeVisible()
    await page.keyboard.press('Escape')

    await setTheme(page, 'light')
    await openLaunchpad(page)
    await expect(page.locator('.os-launchpad-panel')).toBeVisible()
  })
})

test.describe('Launchpad mobile entry', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('opens from the mobile dock', async ({ page }) => {
    await gotoDesktop(page)
    await page.evaluate(() => {
      try {
        localStorage.removeItem('os-launchpad')
      } catch {
        // Ignore storage failures in smoke setup.
      }
    })
    const mobileDock = page.getByRole('navigation', { name: 'Apps' })
    await mobileDock.getByRole('button', { name: 'Launchpad', exact: true }).click()
    await expect(page.getByRole('dialog', { name: 'Launchpad' })).toBeVisible()
    await expect(page.locator('.os-launchpad-grid')).toBeVisible()
  })
})
