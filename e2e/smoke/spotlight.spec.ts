import { expect, test } from '@playwright/test'
import {
  APP_LABELS,
  appWindow,
  gotoDesktop,
  setTheme,
} from '../helpers/os'

async function openSpotlight(page: import('@playwright/test').Page) {
  await page.keyboard.press('Control+KeyK')
  const dialog = page.getByRole('dialog', { name: 'Spotlight Search' })
  await expect(dialog).toBeVisible()
  return dialog
}

async function closeSpotlight(page: import('@playwright/test').Page) {
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('dialog', { name: 'Spotlight Search' }),
  ).toHaveCount(0)
}

test.describe('Spotlight search', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.removeItem('os-spotlight')
      } catch {
        // Ignore storage failures in smoke setup.
      }
    })
    await gotoDesktop(page)
  })

  test('opens with Ctrl+K and closes with Escape', async ({ page }) => {
    await openSpotlight(page)
    await closeSpotlight(page)
  })

  test('opens from Dock Search and launches an application', async ({
    page,
  }) => {
    const dock = page.getByRole('navigation', { name: 'Dock' })
    await dock.getByRole('button', { name: 'Search', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: 'Spotlight Search' })
    await expect(dialog).toBeVisible()

    await page.getByPlaceholder('Search apps, projects, actions…').fill('About Me')
    await expect(dialog.getByRole('option').first()).toBeVisible()
    await page.keyboard.press('Enter')

    await expect(dialog).toHaveCount(0)
    await expect(appWindow(page, APP_LABELS.about)).toBeVisible()
  })

  test('searches projects and opens the Projects app', async ({ page }) => {
    const dialog = await openSpotlight(page)
    await page.getByPlaceholder('Search apps, projects, actions…').fill('Rean Algorithm')
    const option = dialog.getByRole('option', { name: /Rean Algorithm/i }).first()
    await expect(option).toBeVisible()
    await option.click()
    await expect(appWindow(page, APP_LABELS.projects)).toBeVisible()
  })

  test('executes a theme quick action', async ({ page }) => {
    await setTheme(page, 'light')
    const dialog = await openSpotlight(page)
    await page
      .getByPlaceholder('Search apps, projects, actions…')
      .fill('Switch to Dark Mode')
    await dialog.getByRole('option', { name: /Switch to Dark Mode/i }).click()
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('navigates results with arrow keys and persists recent searches', async ({
    page,
  }) => {
    await openSpotlight(page)
    const input = page.getByPlaceholder('Search apps, projects, actions…')
    await input.fill('Contact')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(appWindow(page, APP_LABELS.contact)).toBeVisible()

    await openSpotlight(page)
    await expect(page.getByRole('button', { name: /Contact/i }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Clear' }).click()
    await expect(page.getByText('Search BUNSAL OS')).toBeVisible()
  })

  test('does not open while typing in an app input', async ({ page }) => {
    const dock = page.getByRole('navigation', { name: 'Dock' })
    await dock.getByRole('button', { name: APP_LABELS.contact, exact: true }).click()
    const win = appWindow(page, APP_LABELS.contact)
    await expect(win).toBeVisible()

    const field = win.locator('input, textarea').first()
    await field.click()
    await page.keyboard.press('Control+KeyK')
    await expect(
      page.getByRole('dialog', { name: 'Spotlight Search' }),
    ).toHaveCount(0)
  })

  test('shows light and dark spotlight surfaces', async ({ page }) => {
    await setTheme(page, 'light')
    await openSpotlight(page)
    const panel = page.locator('.os-spotlight-panel')
    await expect(panel).toBeVisible()
    await closeSpotlight(page)

    await setTheme(page, 'dark')
    await openSpotlight(page)
    await expect(page.locator('.os-spotlight-panel')).toBeVisible()
    await expect(page.locator('html')).toHaveClass(/dark/)
  })

  test('keeps search and result focus visible in light and dark', async ({
    page,
  }) => {
    for (const theme of ['dark', 'light'] as const) {
      await setTheme(page, theme)
      const dialog = await openSpotlight(page)
      const input = dialog.getByRole('searchbox', {
        name: 'Search apps, projects, and actions',
      })
      await expect(input).toBeFocused()
      await expect(input).toHaveJSProperty('value', '')

      const fieldFocused = await input.evaluate((el) => {
        const row = el.parentElement
        const rowShadow = row ? getComputedStyle(row).boxShadow : 'none'
        const outline = getComputedStyle(el)
        return (
          rowShadow !== 'none' ||
          (outline.outlineStyle !== 'none' && parseFloat(outline.outlineWidth) >= 2)
        )
      })
      expect(fieldFocused).toBe(true)

      await input.fill('About')
      const selected = dialog.locator('.os-spotlight-result--selected')
      await expect(selected).toBeVisible()
      const resultFocused = await selected.evaluate((el) => {
        const style = getComputedStyle(el)
        return style.outlineStyle === 'solid' && parseFloat(style.outlineWidth) >= 2
      })
      expect(resultFocused).toBe(true)

      await page.keyboard.press('Tab')
      await expect(dialog.getByRole('button', { name: 'Clear search' })).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(dialog.getByRole('option').first()).toBeFocused()
      await page.keyboard.press('Shift+Tab')
      await expect(dialog.getByRole('button', { name: 'Clear search' })).toBeFocused()
      await page.keyboard.press('Shift+Tab')
      await expect(input).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(dialog).toHaveCount(0)
    }
  })

  test('opens Widget Center from a quick action', async ({ page }) => {
    await openSpotlight(page)
    await page
      .getByPlaceholder('Search apps, projects, actions…')
      .fill('Open Widget Center')
    await expect(
      page.locator('#os-spotlight-option-action\\:widget-center'),
    ).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Enter')
    await expect(page.locator('.widget-center')).toBeVisible()
  })
})
