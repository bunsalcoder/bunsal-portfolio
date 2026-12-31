import { expect, test } from '@playwright/test'
import { attachDiagnostics, gotoDesktop, openApp } from '../helpers/os'

test.describe('Motion system & reduced motion', () => {
  test('windowAnimations off sets data-reduce-motion for CSS + shell', async ({
    page,
  }) => {
    const diag = attachDiagnostics(page)

    await page.addInitScript(() => {
      try {
        const raw = localStorage.getItem('os-desktop-prefs')
        const prefs = raw ? JSON.parse(raw) : {}
        localStorage.setItem(
          'os-desktop-prefs',
          JSON.stringify({
            ...prefs,
            reduceMotion: false,
            windowAnimations: false,
          }),
        )
      } catch {
        // Ignore storage failures in smoke setup.
      }
    })

    await gotoDesktop(page)
    await expect(page.locator('html')).toHaveAttribute(
      'data-reduce-motion',
      'true',
    )

    const about = await openApp(page, 'about')
    await expect(about).toBeVisible()
    await expect(about).toHaveAttribute('data-minimized', 'false')

    diag.assertClean()
  })

  test('reduceMotion preference sets data-reduce-motion', async ({ page }) => {
    const diag = attachDiagnostics(page)

    await page.addInitScript(() => {
      try {
        const raw = localStorage.getItem('os-desktop-prefs')
        const prefs = raw ? JSON.parse(raw) : {}
        localStorage.setItem(
          'os-desktop-prefs',
          JSON.stringify({
            ...prefs,
            reduceMotion: true,
            windowAnimations: true,
          }),
        )
      } catch {
        // Ignore storage failures in smoke setup.
      }
    })

    await gotoDesktop(page)
    await expect(page.locator('html')).toHaveAttribute(
      'data-reduce-motion',
      'true',
    )

    diag.assertClean()
  })

  test('CSS motion tokens are present on :root', async ({ page }) => {
    await gotoDesktop(page)

    const tokens = await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement)
      const ms = (prop: string) => {
        const raw = style.getPropertyValue(prop).trim()
        // Browsers may serialize 150ms as .15s
        if (raw.endsWith('ms')) return Number.parseFloat(raw)
        if (raw.endsWith('s')) return Number.parseFloat(raw) * 1000
        return Number.NaN
      }
      return {
        fast: ms('--duration-fast'),
        normal: ms('--duration-normal'),
        smooth: ms('--duration-smooth'),
        theme: ms('--duration-theme'),
        themeReveal: ms('--duration-theme-reveal'),
        ease: style.getPropertyValue('--ease-out').trim(),
      }
    })

    expect(tokens.fast).toBe(150)
    expect(tokens.normal).toBe(200)
    expect(tokens.smooth).toBe(280)
    expect(tokens.theme).toBe(300)
    expect(tokens.themeReveal).toBe(1100)
    expect(tokens.ease).toContain('cubic-bezier')
  })
})
