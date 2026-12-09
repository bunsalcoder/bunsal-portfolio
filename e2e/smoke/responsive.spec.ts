import { expect, test } from '@playwright/test'
import {
  gotoDesktop,
  hasUnexpectedHorizontalOverflow,
  openApp,
  openMobileApp,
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

      if (viewport.width >= 1024) {
        await expect(page.locator('.os-desktop')).toBeVisible()
        await expect(page.getByRole('navigation', { name: 'Dock' })).toBeVisible()
      } else {
        await expect(page.locator('.os-mobile-shell')).toBeVisible()
        await expect(
          page.getByRole('navigation', { name: 'Mobile Dock' }),
        ).toBeVisible()
      }

      expect(await hasUnexpectedHorizontalOverflow(page)).toBe(false)

      if (viewport.width >= 1024) {
        await openApp(page, 'about')
      } else {
        await openMobileApp(page, 'about')
      }

      expect(await hasUnexpectedHorizontalOverflow(page)).toBe(false)
    })
  }
})
