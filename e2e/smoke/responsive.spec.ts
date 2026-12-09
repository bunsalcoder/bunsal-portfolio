import { expect, test } from '@playwright/test'
import {
  gotoDesktop,
  hasUnexpectedHorizontalOverflow,
  openApp,
} from '../helpers/os'

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
] as const

test.describe('Responsive smoke checks', () => {
  for (const viewport of VIEWPORTS) {
    test(`${viewport.name} ${viewport.width}×${viewport.height} renders without H-overflow`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      })
      await gotoDesktop(page)

      await expect(page.locator('.os-desktop')).toBeVisible()

      if (viewport.width >= 1024) {
        await expect(page.getByRole('navigation', { name: 'Dock' })).toBeVisible()
      } else {
        await expect(page.getByRole('navigation', { name: 'Apps' })).toBeVisible()
      }

      expect(await hasUnexpectedHorizontalOverflow(page)).toBe(false)

      // Open one primary app and re-check overflow (Resume previously caused
      // mobile/tablet H-overflow — BUN-008).
      if (viewport.width >= 1024) {
        await openApp(page, 'about')
      } else {
        await page
          .getByRole('navigation', { name: 'Apps' })
          .getByRole('button', { name: 'About Me' })
          .click()
        await expect(
          page.getByRole('dialog', { name: 'About Me' }),
        ).toBeVisible()
      }

      expect(await hasUnexpectedHorizontalOverflow(page)).toBe(false)
    })
  }
})
