import { expect, test, type Page } from '@playwright/test'
import {
  APP_LABELS,
  appWindow,
  gotoDesktop,
  minimizeApp,
  openApp,
  openMissionControl,
  openSpotlight,
} from '../helpers/os'

async function openSpacesMenu(page: Page) {
  const toggle = page.getByRole('button', { name: /^Virtual desktop:/ })
  await toggle.click()
  await expect(
    page.getByRole('listbox', { name: 'Virtual desktops' }),
  ).toBeVisible()
}

async function desktopCount(page: Page) {
  return page.evaluate(() => {
    try {
      const raw = localStorage.getItem('os-virtual-desktops')
      if (!raw) return 0
      const parsed = JSON.parse(raw) as { desktops?: unknown[] }
      return Array.isArray(parsed.desktops) ? parsed.desktops.length : 0
    } catch {
      return 0
    }
  })
}

async function activeDesktopId(page: Page) {
  return page.locator('#os-window-stage').getAttribute('data-active-desktop')
}

test.describe('Virtual desktops', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.removeItem('os-virtual-desktops')
      } catch {
        // Ignore private-mode failures.
      }
    })
    await gotoDesktop(page)
  })

  test('migrates to one default desktop and persists create/switch', async ({
    page,
  }) => {
    await expect.poll(async () => desktopCount(page)).toBe(1)
    const initialId = await activeDesktopId(page)
    expect(initialId).toBeTruthy()

    await openSpacesMenu(page)
    await page.getByRole('button', { name: 'New Desktop' }).click()
    await expect.poll(async () => desktopCount(page)).toBe(2)

    const secondId = await activeDesktopId(page)
    expect(secondId).toBeTruthy()
    expect(secondId).not.toBe(initialId)

    await openSpacesMenu(page)
    await page.locator(`[role="option"][data-desktop-id="${initialId}"]`).click()
    await expect(page.locator('#os-window-stage')).toHaveAttribute(
      'data-active-desktop',
      initialId!,
    )
  })

  test('assigns new apps to the active desktop and switches for foreign apps', async ({
    page,
  }) => {
    await openApp(page, 'about')
    const about = appWindow(page, APP_LABELS.about)
    await expect(about).toHaveAttribute('data-desktop-hidden', 'false')

    await openSpacesMenu(page)
    await page.getByRole('button', { name: 'New Desktop' }).click()

    await expect(about).toHaveAttribute('data-desktop-hidden', 'true')
    await openApp(page, 'projects')
    const projects = appWindow(page, APP_LABELS.projects)
    await expect(projects).toHaveAttribute('data-desktop-hidden', 'false')
    await expect(about).toHaveAttribute('data-desktop-hidden', 'true')

    // Opening About (other desktop) switches without duplicating.
    await openApp(page, 'about')
    await expect(about).toHaveAttribute('data-desktop-hidden', 'false')
    await expect(about).toHaveAttribute('data-active', 'true')
    await expect(page.locator('.os-window[aria-label="About Me"]')).toHaveCount(
      1,
    )
  })

  test('Mission Control lists all desktops and supports move / remove', async ({
    page,
  }) => {
    await openApp(page, 'about')
    await openSpacesMenu(page)
    await page.getByRole('button', { name: 'New Desktop' }).click()
    await openApp(page, 'contact')

    const dialog = await openMissionControl(page)
    await expect(dialog.locator('.os-mission-spaces')).toBeVisible()
    await expect(dialog.locator('.os-mission-space')).toHaveCount(2)
    await expect(dialog.locator('[data-mission-app="about"]')).toBeVisible()
    await expect(dialog.locator('[data-mission-app="contact"]')).toBeVisible()

    const aboutCard = dialog.locator('[data-mission-app="about"]')
    const select = aboutCard.locator('select.os-mission-move-select')
    const targetValue = await select
      .locator('option:not([disabled])')
      .first()
      .getAttribute('value')
    expect(targetValue).toBeTruthy()
    await select.selectOption(targetValue!)

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)

    const about = appWindow(page, APP_LABELS.about)
    const contact = appWindow(page, APP_LABELS.contact)
    await expect(about).toHaveAttribute('data-desktop-hidden', 'false')
    await expect(contact).toHaveAttribute('data-desktop-hidden', 'false')

    const mc = await openMissionControl(page)
    const inactive = mc.locator(
      '.os-mission-space[data-desktop-active="false"]',
    )
    await inactive.getByRole('button', { name: /^Remove / }).click()
    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    await expect(mc.locator('.os-mission-space')).toHaveCount(1)
    await page.keyboard.press('Escape')

    await expect(about).toBeVisible()
    await expect(contact).toBeVisible()
  })

  test('asks before removing a desktop that still has open windows', async ({
    page,
  }) => {
    await openApp(page, 'about')
    await openSpacesMenu(page)
    await page.getByRole('button', { name: 'New Desktop' }).click()
    await openApp(page, 'contact')

    const mc = await openMissionControl(page)
    const inactive = mc.locator(
      '.os-mission-space[data-desktop-active="false"]',
    )
    await inactive.getByRole('button', { name: /^Remove / }).click()
    const confirm = page.getByRole('alertdialog')
    await expect(confirm).toBeVisible()
    await expect(confirm).toContainText('will move to an adjacent desktop')
    await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(confirm).toHaveCount(0)
    await expect(mc.locator('.os-mission-space')).toHaveCount(2)

    await inactive.getByRole('button', { name: /^Remove / }).click()
    await page.keyboard.press('Enter')
    await expect(confirm).toHaveCount(0)
    await expect(mc.locator('.os-mission-space')).toHaveCount(2)

    await inactive.getByRole('button', { name: /^Remove / }).click()
    await confirm.getByRole('button', { name: 'Remove Desktop', exact: true }).click()
    await expect(mc.locator('.os-mission-space')).toHaveCount(1)
    await page.keyboard.press('Escape')

    await expect(appWindow(page, APP_LABELS.about)).toBeVisible()
    await expect(appWindow(page, APP_LABELS.contact)).toBeVisible()
  })

  test('preserves minimize across desktop switches and restores via shortcut', async ({
    page,
  }) => {
    await openApp(page, 'about')
    await minimizeApp(page, 'about')
    await expect(appWindow(page, APP_LABELS.about)).toHaveAttribute(
      'data-minimized',
      'true',
    )

    await openSpacesMenu(page)
    await page.getByRole('button', { name: 'New Desktop' }).click()
    await openApp(page, 'projects')

    await page.keyboard.press('Control+Alt+ArrowLeft')
    await expect(appWindow(page, APP_LABELS.about)).toHaveAttribute(
      'data-minimized',
      'true',
    )
    await expect(appWindow(page, APP_LABELS.about)).toHaveAttribute(
      'data-desktop-hidden',
      'false',
    )

    await page.keyboard.press('Control+Shift+KeyM')
    await expect(appWindow(page, APP_LABELS.about)).toHaveAttribute(
      'data-minimized',
      'false',
    )
  })

  test('coexists with Spotlight and keeps shell chrome across switches', async ({
    page,
  }) => {
    await openSpacesMenu(page)
    await page.getByRole('button', { name: 'New Desktop' }).click()

    const spotlight = await openSpotlight(page)
    await page
      .getByPlaceholder('Search apps, projects, actions…')
      .fill('About Me')
    await expect(spotlight.getByRole('option').first()).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(appWindow(page, APP_LABELS.about)).toBeVisible()

    await page.keyboard.press('Control+Alt+ArrowLeft')
    await expect(page.getByRole('navigation', { name: 'Dock' })).toBeVisible()
    await expect(
      page.getByRole('button', { name: /^Virtual desktop:/ }),
    ).toBeVisible()
    await expect(page.locator('.glass-menubar')).toBeVisible()
  })

  test('recovers from malformed stored configuration', async ({ page }) => {
    await page.evaluate(() => {
      localStorage.setItem('os-virtual-desktops', '{not-json')
    })
    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect.poll(async () => desktopCount(page)).toBe(1)
  })
})
