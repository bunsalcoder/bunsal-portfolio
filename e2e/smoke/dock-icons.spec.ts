import { expect, test } from '@playwright/test'
import { attachDiagnostics, gotoDesktop, openApp } from '../helpers/os'

test.describe('Dock Close All icon', () => {
  test('exposes Close All with close-windows semantics and closes windows', async ({
    page,
  }) => {
    const diagnostics = attachDiagnostics(page)
    await gotoDesktop(page)

    const dock = page.getByRole('navigation', { name: 'Dock' })
    const closeAll = dock.getByRole('button', { name: 'Close All' })
    await expect(closeAll).toBeVisible()
    await expect(closeAll).toHaveAttribute('aria-label', 'Close All')
    await expect(closeAll).toHaveAttribute('title', 'Close All')

    await openApp(page, 'about')
    await openApp(page, 'projects')
    await expect(page.locator('.os-window')).toHaveCount(2)

    await closeAll.click()
    await expect(page.locator('.os-window')).toHaveCount(0)

    diagnostics.assertClean()
  })
})
