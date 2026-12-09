import { expect, test } from '@playwright/test'
import {
  APP_LABELS,
  appWindow,
  confirmAppSwitcher,
  gotoDesktop,
  openApp,
  openAppSwitcher,
} from '../helpers/os'

test.describe('App Switcher', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
  })

  test('opens via Ctrl+Alt+Tab fallback, navigates, and activates selection', async ({
    page,
  }) => {
    await openApp(page, 'about')
    await openApp(page, 'projects')
    await openApp(page, 'experience')

    // Frontmost is Experience. openAppIds is z-desc, so switcher starts on
    // the next app (Projects). One ArrowRight lands on About Me.
    const switcher = await openAppSwitcher(page)
    await expect(switcher.getByRole('option')).toHaveCount(3)

    await page.keyboard.press('ArrowRight')
    const aboutOption = switcher.getByRole('option', { name: APP_LABELS.about })
    await expect(aboutOption).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Enter')

    await expect(
      page.getByRole('dialog', { name: 'Switch Application' }),
    ).toHaveCount(0)
    await expect(appWindow(page, APP_LABELS.about)).toHaveAttribute(
      'data-active',
      'true',
    )

    // Release hold modifiers after Enter confirm.
    await page.keyboard.up('Alt')
    await page.keyboard.up('Control')

    // Second pass: open switcher and select by click.
    const again = await openAppSwitcher(page)
    await again.getByRole('option', { name: APP_LABELS.projects }).click()
    await expect(
      page.getByRole('dialog', { name: 'Switch Application' }),
    ).toHaveCount(0)
    await expect(appWindow(page, APP_LABELS.projects)).toHaveAttribute(
      'data-active',
      'true',
    )

    await page.keyboard.up('Alt')
    await page.keyboard.up('Control')
  })

  test('confirms the hold-release path when key events reach the page', async ({
    page,
  }) => {
    await openApp(page, 'contact')
    await openApp(page, 'resume')

    await openAppSwitcher(page)
    await page.keyboard.press('ArrowLeft')
    await confirmAppSwitcher(page)

    const active = page.locator('.os-window[data-active="true"]')
    await expect(active).toBeVisible()
  })
})
