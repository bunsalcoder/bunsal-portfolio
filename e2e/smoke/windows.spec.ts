import { expect, test } from '@playwright/test'
import {
  APP_LABELS,
  appWindow,
  closeApp,
  focusAppViaDock,
  gotoDesktop,
  minimizeApp,
  openApp,
  restoreAppFromDock,
} from '../helpers/os'

test('keeps unavailable application menus from acting as empty controls', async ({
  page,
}) => {
  await gotoDesktop(page)
  const menus = page.getByRole('navigation', { name: 'Application menus' })
  for (const label of ['File', 'Edit', 'View', 'Window']) {
    const item = menus.getByRole('button', { name: `${label} menu, unavailable` })
    await expect(item).toBeVisible()
    await expect(item).toBeDisabled()
    await expect(item).toHaveText(label)
  }
  await expect(page.getByText('Interface preview only')).toHaveCount(0)
  await expect(page.locator('[role="note"]')).toHaveCount(0)
})

test.describe('Window management', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
  })

  test('opens multiple windows, switches focus, minimizes, restores, and closes', async ({
    page,
  }) => {
    await openApp(page, 'about')
    await openApp(page, 'projects')

    const about = appWindow(page, APP_LABELS.about)
    const projects = appWindow(page, APP_LABELS.projects)

    await expect(projects).toHaveAttribute('data-active', 'true')
    await expect(about).toHaveAttribute('data-active', 'false')

    await focusAppViaDock(page, 'about')
    await expect(about).toHaveAttribute('data-active', 'true')
    await expect(projects).toHaveAttribute('data-active', 'false')

    await minimizeApp(page, 'about')
    await expect(projects).toHaveAttribute('data-active', 'true')

    await restoreAppFromDock(page, 'about')
    await expect(about).toHaveAttribute('data-minimized', 'false')
    await expect(about).toHaveAttribute('data-active', 'true')

    await closeApp(page, 'about')
    await expect(projects).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Dock' })).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Dock' }).getByRole('button', {
        name: APP_LABELS.projects,
        exact: true,
      }),
    ).toBeVisible()
  })

  test('resets open windows and geometry after reload (session-only WM)', async ({
    page,
  }) => {
    await openApp(page, 'about')
    await openApp(page, 'projects')

    // Maximize the frontmost window, then minimize it — both states must
    // disappear after reload (WM is session-only; prefs are not).
    const projects = appWindow(page, APP_LABELS.projects)
    await projects
      .getByRole('button', { name: `Maximize ${APP_LABELS.projects}` })
      .click()
    await expect(projects).toHaveAttribute('data-maximized', 'true')

    await minimizeApp(page, 'projects')
    await expect(projects).toHaveAttribute('data-minimized', 'true')
    await expect(appWindow(page, APP_LABELS.about)).toHaveAttribute(
      'data-active',
      'true',
    )

    // Theme preference is persisted; window geometry is not.
    await page.evaluate(() => {
      localStorage.setItem('os-theme-pref', 'light')
      localStorage.setItem('theme', 'light')
    })

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Dock' })).toBeVisible()

    await expect(appWindow(page, APP_LABELS.about)).toHaveCount(0)
    await expect(appWindow(page, APP_LABELS.projects)).toHaveCount(0)

    await expect(page.locator('html')).not.toHaveClass(/dark/)

    const reopened = await openApp(page, 'about')
    await expect(reopened).toHaveAttribute('data-minimized', 'false')
    await expect(reopened).toHaveAttribute('data-maximized', 'false')
    await expect(reopened).toHaveAttribute('data-active', 'true')
  })
})
