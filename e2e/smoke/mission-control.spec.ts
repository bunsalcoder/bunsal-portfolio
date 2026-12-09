import { expect, test } from '@playwright/test'
import {
  APP_LABELS,
  appWindow,
  focusAppViaDock,
  gotoDesktop,
  minimizeApp,
  openApp,
  openMissionControl,
  openSpotlight,
  openWidgetCenter,
  setTheme,
} from '../helpers/os'

test.describe('Mission Control overview', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
  })

  test('opens with shortcut, closes with Escape, and shows empty state', async ({
    page,
  }) => {
    const dialog = await openMissionControl(page)
    await expect(dialog.getByText('No windows open')).toBeVisible()
    await expect(
      dialog.getByRole('button', { name: 'Open Launchpad' }),
    ).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  })

  test('lists open windows, focuses selection, and restores minimized', async ({
    page,
  }) => {
    await openApp(page, 'about')
    await openApp(page, 'projects')
    // Bring About forward so its traffic lights are clickable (not covered).
    await focusAppViaDock(page, 'about')
    await minimizeApp(page, 'about')

    const dialog = await openMissionControl(page)
    await expect(
      dialog.locator('[data-mission-app="projects"]'),
    ).toBeVisible()
    await expect(
      dialog.locator('[data-mission-app="about"][data-minimized="true"]'),
    ).toBeVisible()

    await dialog.locator('[data-mission-app="about"]').click()
    await expect(dialog).toHaveCount(0)
    const about = appWindow(page, APP_LABELS.about)
    await expect(about).toHaveAttribute('data-minimized', 'false')
    await expect(about).toHaveAttribute('data-active', 'true')
  })

  test('supports minimize, maximize, and explicit close actions', async ({
    page,
  }) => {
    await openApp(page, 'contact')
    const dialog = await openMissionControl(page)
    const card = dialog.locator('[data-mission-app="contact"]')

    await card.getByRole('button', { name: `Maximize ${APP_LABELS.contact}` }).click()
    await expect(card).toHaveAttribute('data-maximized', 'true')
    await expect(appWindow(page, APP_LABELS.contact)).toHaveAttribute(
      'data-maximized',
      'true',
    )

    await card
      .getByRole('button', { name: `Restore ${APP_LABELS.contact}` })
      .click()
    await expect(card).toHaveAttribute('data-maximized', 'false')

    await card
      .getByRole('button', { name: `Minimize ${APP_LABELS.contact}` })
      .click()
    await expect(card).toHaveAttribute('data-minimized', 'true')
    await expect(appWindow(page, APP_LABELS.contact)).toHaveAttribute(
      'data-minimized',
      'true',
    )

    await card.getByRole('button', { name: `Close ${APP_LABELS.contact}` }).click()
    await expect(card).toHaveCount(0)
    await expect(appWindow(page, APP_LABELS.contact)).toHaveCount(0)
    await expect(dialog.getByText('No windows open')).toBeVisible()
  })

  test('coexists with Spotlight, Launchpad, and Widget Center', async ({
    page,
  }) => {
    await openApp(page, 'about')
    await openMissionControl(page)
    await expect(
      page.getByRole('dialog', { name: 'Mission Control' }),
    ).toBeVisible()

    await openSpotlight(page)
    await expect(
      page.getByRole('dialog', { name: 'Mission Control' }),
    ).toHaveCount(0)
    await expect(
      page.getByRole('dialog', { name: 'Spotlight Search' }),
    ).toBeVisible()

    const spotlight = page.getByRole('dialog', { name: 'Spotlight Search' })
    await spotlight
      .getByPlaceholder('Search apps, projects, actions…')
      .fill('mission control')
    await spotlight
      .getByRole('option', { name: /Open Mission Control/i })
      .first()
      .click()
    await expect(
      page.getByRole('dialog', { name: 'Spotlight Search' }),
    ).toHaveCount(0)
    await expect(
      page.getByRole('dialog', { name: 'Mission Control' }),
    ).toBeVisible()

    await page.keyboard.press('Escape')
    await page
      .getByRole('navigation', { name: 'Dock' })
      .getByRole('button', { name: 'Launchpad', exact: true })
      .click()
    await expect(page.getByRole('dialog', { name: 'Launchpad' })).toBeVisible()
    await expect(
      page.getByRole('dialog', { name: 'Mission Control' }),
    ).toHaveCount(0)

    await page.keyboard.press('Escape')
    await openWidgetCenter(page)
    await expect(page.locator('.widget-center')).toBeVisible()
  })

  test('supports light and dark surfaces', async ({ page }) => {
    await openApp(page, 'skills')
    await setTheme(page, 'dark')
    let dialog = await openMissionControl(page)
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')

    await setTheme(page, 'light')
    dialog = await openMissionControl(page)
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('[data-mission-app="skills"]')).toBeVisible()
  })

  test('opens Launchpad from empty state', async ({ page }) => {
    const dialog = await openMissionControl(page)
    await dialog.getByRole('button', { name: 'Open Launchpad' }).click()
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('dialog', { name: 'Launchpad' })).toBeVisible()
  })
})
