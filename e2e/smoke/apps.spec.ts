import { expect, test } from '@playwright/test'
import {
  APP_LABELS,
  appWindow,
  closeApp,
  gotoDesktop,
  openApp,
  type AppKey,
} from '../helpers/os'

const APP_MARKERS: Record<AppKey, RegExp | string> = {
  about: /Full-stack developer building practical web applications/i,
  projects: 'Projects',
  experience: 'Experience',
  skills: 'Tech Stack',
  resume: 'Resume',
  contact: /Get in Touch/i,
  appearance: 'Appearance',
}

test.describe('App navigation', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
  })

  test('opens each of the seven applications with expected content', async ({
    page,
  }) => {
    for (const key of Object.keys(APP_LABELS) as AppKey[]) {
      const win = await openApp(page, key)
      const marker = APP_MARKERS[key]
      if (typeof marker === 'string') {
        await expect(win.getByText(marker, { exact: true }).first()).toBeVisible()
      } else {
        await expect(win.getByText(marker).first()).toBeVisible()
      }
      await closeApp(page, key)
    }
  })

  test('closes an app and reopens it while the desktop stays usable', async ({
    page,
  }) => {
    await openApp(page, 'projects')
    await closeApp(page, 'projects')

    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Dock' })).toBeVisible()
    await expect(appWindow(page, APP_LABELS.projects)).toHaveCount(0)

    const reopened = await openApp(page, 'projects')
    await expect(reopened.locator('.projects-title')).toHaveText('Projects')
  })
})
