import { expect, test, type Page } from '@playwright/test'
import { gotoDesktop, openMobileApp } from '../helpers/os'

async function assertNoDockOverlap(page: Page) {
  const overlap = await page.evaluate(() => {
    const dock = document.querySelector('.os-mobile-dock-bar')
    const grid = document.querySelector('.os-mobile-app-grid')
    if (!dock || !grid) return true
    const dockBox = dock.getBoundingClientRect()
    const icons = Array.from(grid.querySelectorAll('.os-mobile-app-icon'))
    return icons.some((icon) => {
      const box = icon.getBoundingClientRect()
      const verticallyOverlaps =
        box.bottom > dockBox.top + 1 && box.top < dockBox.bottom - 1
      const horizontallyOverlaps =
        box.right > dockBox.left + 1 && box.left < dockBox.right - 1
      return verticallyOverlaps && horizontallyOverlaps
    })
  })
  expect(overlap).toBe(false)
}

async function assertLastIconReachable(page: Page) {
  const grid = page.getByRole('list', { name: 'Applications' })
  const lastIcon = grid.getByRole('button').last()
  await lastIcon.scrollIntoViewIfNeeded()
  await expect(lastIcon).toBeVisible()

  const fullyVisible = await lastIcon.evaluate((node) => {
    const box = node.getBoundingClientRect()
    const dock = document.querySelector('.os-mobile-dock-bar')
    const dockTop = dock?.getBoundingClientRect().top ?? window.innerHeight
    return box.bottom <= dockTop + 1 && box.top >= 0
  })
  expect(fullyVisible).toBe(true)
}

test.describe('Mobile home screen & dock (BUN-054)', () => {
  test('keeps every home icon accessible above the dock at 360×640', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    await gotoDesktop(page)

    await expect(page.getByLabel('Greeting')).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Mobile Dock' }),
    ).toBeVisible()

    const grid = page.getByRole('list', { name: 'Applications' })
    await expect(grid.getByRole('button')).toHaveCount(7)

    await assertLastIconReachable(page)
    await assertNoDockOverlap(page)
  })

  test('dock stays anchored while the home grid scrolls', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await gotoDesktop(page)

    const dock = page.getByRole('navigation', { name: 'Mobile Dock' })
    const before = await dock.boundingBox()
    expect(before).toBeTruthy()

    await page.locator('.os-mobile-home-scroll').evaluate((node) => {
      node.scrollTop = node.scrollHeight
    })

    const after = await dock.boundingBox()
    expect(after).toBeTruthy()
    expect(Math.abs((after?.y ?? 0) - (before?.y ?? 0))).toBeLessThan(1)
    await assertNoDockOverlap(page)
  })

  test('App Library lists every registered app and supports search', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await gotoDesktop(page)

    await page
      .getByRole('navigation', { name: 'Mobile Dock' })
      .getByRole('button', { name: 'App Library' })
      .click()

    const library = page.getByRole('dialog', { name: 'App Library' })
    await expect(library).toBeVisible()
    const search = library.getByRole('searchbox', { name: 'Search apps' })
    await expect(search).toBeFocused()
    const searchRing = await search.evaluate((el) => {
      const field = el.parentElement
      const shadow = field ? getComputedStyle(field).boxShadow : 'none'
      const outline = getComputedStyle(el)
      return (
        shadow !== 'none' ||
        (outline.outlineStyle !== 'none' && parseFloat(outline.outlineWidth) >= 2)
      )
    })
    expect(searchRing).toBe(true)
    await page.keyboard.press('Shift+Tab')
    await expect(
      library.getByRole('button', { name: 'Close', exact: true }),
    ).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(search).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(library).toHaveCount(0)

    await page
      .getByRole('navigation', { name: 'Mobile Dock' })
      .getByRole('button', { name: 'App Library' })
      .click()
    await expect(library).toBeVisible()
    await expect(library.getByRole('heading', { name: 'Portfolio' })).toBeVisible()
    await expect(library.getByRole('heading', { name: 'System' })).toBeVisible()

    for (const label of [
      'About Me',
      'Projects',
      'Experience',
      'Tech Stack',
      'Resume',
      'Contact',
      'Settings',
    ]) {
      await expect(library.getByRole('button', { name: label })).toBeVisible()
    }

    await library.getByRole('searchbox', { name: 'Search apps' }).fill('zzzz')
    await expect(library.getByRole('status')).toContainText('No apps match')

    await library.getByRole('searchbox', { name: 'Search apps' }).fill('resume')
    await expect(library.getByRole('button', { name: 'Resume' })).toBeVisible()
    await expect(library.getByRole('button', { name: 'Projects' })).toHaveCount(0)

    await library.getByRole('button', { name: 'Resume' }).click()
    await expect(page.locator('[data-os-mobile-app="resume"]')).toBeVisible()
  })

  test('opens apps from the home grid and dock without covering icons', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 430, height: 932 })
    await gotoDesktop(page)
    await assertNoDockOverlap(page)

    await openMobileApp(page, 'contact')
    await expect(page.locator('[data-os-mobile-app="contact"]')).toBeVisible()
    await page.getByRole('button', { name: 'Home', exact: true }).click()

    await page
      .getByRole('navigation', { name: 'Mobile Dock' })
      .getByRole('button', { name: 'Resume' })
      .click()
    await expect(page.locator('[data-os-mobile-app="resume"]')).toBeVisible()
  })

  test('desktop shell remains unchanged at desktop viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await gotoDesktop(page)
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(page.locator('.os-mobile-shell')).toHaveCount(0)
    await expect(
      page.getByRole('navigation', { name: 'Dock', exact: true }),
    ).toBeVisible()
  })
})
