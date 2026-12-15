import { expect, test } from '@playwright/test'
import { attachDiagnostics, gotoDesktop } from '../helpers/os'

test.describe('Application startup', () => {
  test('boots the desktop shell without page errors or failed app requests', async ({
    page,
  }) => {
    const diagnostics = attachDiagnostics(page)

    await gotoDesktop(page)

    await expect(page).toHaveTitle(/Bunsal OS/i)
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Dock' })).toBeVisible()
    await expect(page.locator('header.os-layer-menubar')).toBeVisible()
    await expect(page.getByText('BUNSAL OS').first()).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Desktop apps' }),
    ).toBeVisible()

    diagnostics.assertClean()
  })
})
