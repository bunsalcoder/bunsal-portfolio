import { expect, type Page, type Response } from '@playwright/test'

/** Primary portfolio applications (dock / side-nav titles). */
export const APP_LABELS = {
  about: 'About Me',
  projects: 'Projects',
  experience: 'Experience',
  skills: 'Tech Stack',
  resume: 'Resume',
  contact: 'Contact',
  appearance: 'System Settings',
} as const

export type AppKey = keyof typeof APP_LABELS

/** Resume PDF path under Vite `base` (local default `/`). */
function withViteBase(assetPath: string): string {
  const raw = process.env.VITE_BASE_PATH?.trim() || '/'
  const base = raw.endsWith('/') ? raw : `${raw}/`
  const normalized = assetPath.startsWith('/') ? assetPath.slice(1) : assetPath
  return `${base}${normalized}`
}

export const RESUME_PDF_PATH = withViteBase(
  '/docs/HUL Bunsal - Full-Stack Application.pdf',
)

/** Collect page errors and failed same-origin app requests during a session. */
export function attachDiagnostics(page: Page) {
  const pageErrors: string[] = []
  const failedRequests: string[] = []

  page.on('pageerror', (error) => {
    pageErrors.push(error.message)
  })

  page.on('response', (response: Response) => {
    if (response.status() < 400) return
    const url = response.url()
    // Ignore third-party font/CDN noise; track app + local asset failures.
    if (
      url.includes('fonts.googleapis.com') ||
      url.includes('fonts.gstatic.com') ||
      url.includes('emailjs.com') ||
      url.includes('open-meteo.com')
    ) {
      return
    }
    failedRequests.push(`${response.status()} ${url}`)
  })

  return {
    pageErrors,
    failedRequests,
    assertClean: () => {
      expect(pageErrors, `uncaught page errors:\n${pageErrors.join('\n')}`).toEqual(
        [],
      )
      expect(
        failedRequests,
        `failed application requests:\n${failedRequests.join('\n')}`,
      ).toEqual([])
    },
  }
}

/** Block live EmailJS traffic so smoke tests never send real mail. */
export async function blockEmailJs(page: Page) {
  const hits: string[] = []
  await page.route(/emailjs\.com/i, async (route) => {
    hits.push(route.request().url())
    await route.abort()
  })
  return hits
}

/** Fulfill EmailJS send with HTTP 200 so Contact can reach a real success path. */
export async function mockEmailJsSuccess(page: Page) {
  const hits: string[] = []
  await page.route(/api\.emailjs\.com/i, async (route) => {
    hits.push(route.request().url())
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: 'OK',
    })
  })
  return hits
}

/** Fulfill EmailJS send with a non-OK status for actionable failure coverage. */
export async function mockEmailJsFailure(page: Page, status = 500) {
  const hits: string[] = []
  await page.route(/api\.emailjs\.com/i, async (route) => {
    hits.push(route.request().url())
    await route.fulfill({
      status,
      contentType: 'application/json',
      body: 'Service unavailable',
    })
  })
  return hits
}

/** Open the menubar Notification Center panel. */
export async function openNotificationCenter(page: Page) {
  const toggle = page.getByRole('button', { name: /^Notifications/ }).first()
  await toggle.click()
  const panel = page.locator('.notification-center')
  await expect(panel).toBeVisible()
  return panel
}

/** Open the menubar Widget Center dashboard (hosts Weather / clocks / etc.). */
export async function openWidgetCenter(page: Page) {
  const panel = page.locator('.widget-center')
  if (await panel.isVisible()) return panel
  const toggle = page.getByRole('button', { name: 'Widget Center' }).first()
  await toggle.click()
  await expect(panel).toBeVisible()
  return panel
}

/** Dismiss Widget Center when open (Escape / already closed is fine). */
export async function closeWidgetCenter(page: Page) {
  const panel = page.locator('.widget-center')
  if (!(await panel.isVisible())) return
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
}

/** Ensure Notification Center starts empty (no legacy demo seeds). */
export async function clearStoredNotifications(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('os-notifications', '[]')
    } catch {
      // Ignore quota / private-mode failures in smoke setup.
    }
  })
}

export async function gotoDesktop(page: Page) {
  await page.goto('/?view=os')

  const viewport = page.viewportSize()
  const desktopShell = !viewport || viewport.width >= 1024
  if (desktopShell) {
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Dock' })).toBeVisible()
  } else {
    await expect(page.locator('.os-mobile-shell')).toBeVisible()
    await expect(
      page.getByRole('navigation', { name: 'Mobile Dock' }),
    ).toBeVisible()
  }
}

/** Open a portfolio app from the mobile home grid, dock, or App Library. */
export async function openMobileApp(page: Page, key: AppKey) {
  const title = APP_LABELS[key]
  const label =
    key === 'appearance'
      ? 'Settings'
      : key === 'about'
        ? 'About Me'
        : key === 'skills'
          ? 'Tech Stack'
          : title

  const homeBtn = page
    .getByRole('list', { name: 'Applications' })
    .getByRole('button', { name: label })
  const dockBtn = page
    .getByRole('navigation', { name: 'Mobile Dock' })
    .getByRole('button', { name: label })

  // Prefer the home grid; scroll if the icon sits below the fold.
  if ((await homeBtn.count()) > 0) {
    await homeBtn.scrollIntoViewIfNeeded()
    await homeBtn.click()
  } else if ((await dockBtn.count()) > 0) {
    await dockBtn.click()
  } else {
    await page
      .getByRole('navigation', { name: 'Mobile Dock' })
      .getByRole('button', { name: 'App Library' })
      .click()
    await page
      .getByRole('dialog', { name: 'App Library' })
      .getByRole('button', { name: label })
      .click()
  }

  await expect(page.locator(`[data-os-mobile-app="${key}"]`)).toBeVisible()
}

/**
 * Application window frame. Uses a CSS locator so minimized windows
 * (aria-hidden) remain addressable for restore/close assertions.
 */
export function appWindow(page: Page, title: string) {
  return page.locator(`.os-window[aria-label="${title}"]`)
}

export async function openApp(page: Page, key: AppKey) {
  await closeWidgetCenter(page)
  const title = APP_LABELS[key]
  const dock = page.getByRole('navigation', { name: 'Dock' })
  await dock.getByRole('button', { name: title, exact: true }).click()
  const win = appWindow(page, title)
  await expect(win).toBeVisible()
  await expect(win).toHaveAttribute('data-minimized', 'false')
  return win
}

export async function closeApp(page: Page, key: AppKey) {
  const title = APP_LABELS[key]
  const win = appWindow(page, title)
  await win.getByRole('button', { name: `Close ${title}` }).click()
  await expect(win).toHaveCount(0)
}

export async function minimizeApp(page: Page, key: AppKey) {
  const title = APP_LABELS[key]
  const win = appWindow(page, title)
  await win.getByRole('button', { name: `Minimize ${title}` }).click()
  await expect(win).toHaveAttribute('data-minimized', 'true')
}

export async function restoreAppFromDock(page: Page, key: AppKey) {
  const title = APP_LABELS[key]
  const dock = page.getByRole('navigation', { name: 'Dock' })
  await dock.getByRole('button', { name: title, exact: true }).click()
  const win = appWindow(page, title)
  await expect(win).toBeVisible()
  await expect(win).toHaveAttribute('data-minimized', 'false')
  return win
}

export async function focusAppViaDock(page: Page, key: AppKey) {
  const title = APP_LABELS[key]
  const dock = page.getByRole('navigation', { name: 'Dock' })
  await dock.getByRole('button', { name: title, exact: true }).click()
  const win = appWindow(page, title)
  await expect(win).toHaveAttribute('data-active', 'true')
  return win
}

/**
 * Open the in-app App Switcher via Ctrl+Alt+Tab (documented fallback when
 * host OS steals plain Alt+Tab). Leaves Alt held so the overlay stays open.
 */
export async function openAppSwitcher(page: Page) {
  await page.keyboard.down('Control')
  await page.keyboard.down('Alt')
  await page.keyboard.press('Tab')
  const switcher = page.getByRole('dialog', { name: 'Switch Application' })
  await expect(switcher).toBeVisible()
  return switcher
}

/** Open Spotlight via Ctrl+K. */
export async function openSpotlight(page: Page) {
  await page.keyboard.press('Control+KeyK')
  const dialog = page.getByRole('dialog', { name: 'Spotlight Search' })
  await expect(dialog).toBeVisible()
  return dialog
}

/**
 * Open Mission Control via Ctrl+Shift+ArrowUp.
 * (Ctrl+Shift+M remains Restore Minimized Windows.)
 * Blurs editable fields first — the chord intentionally ignores typing targets.
 */
export async function openMissionControl(page: Page) {
  await page.evaluate(() => {
    const el = document.activeElement
    if (el instanceof HTMLElement) el.blur()
  })
  await page.keyboard.press('Control+Shift+ArrowUp')
  const dialog = page.getByRole('dialog', { name: 'Mission Control' })
  await expect(dialog).toBeVisible()
  return dialog
}

export async function closeMissionControl(page: Page) {
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('dialog', { name: 'Mission Control' }),
  ).toHaveCount(0)
}

export async function closeSpotlight(page: Page) {
  await page.keyboard.press('Escape')
  await expect(
    page.getByRole('dialog', { name: 'Spotlight Search' }),
  ).toHaveCount(0)
}

export async function confirmAppSwitcher(page: Page) {
  await page.keyboard.up('Alt')
  await page.keyboard.up('Control')
  await expect(
    page.getByRole('dialog', { name: 'Switch Application' }),
  ).toHaveCount(0)
}

export async function setTheme(page: Page, theme: 'light' | 'dark') {
  await closeWidgetCenter(page)
  const themeToggle = page
    .getByRole('button', { name: /^(Light Mode|Dark Mode)$/ })
    .first()
  await themeToggle.click()
  await page.getByRole('button', { name: theme, exact: true }).click()
  if (theme === 'dark') {
    await expect(page.locator('html')).toHaveClass(/dark/)
  } else {
    await expect(page.locator('html')).not.toHaveClass(/dark/)
  }
}

/** True when document scrollWidth exceeds clientWidth beyond a small tolerance. */
export async function hasUnexpectedHorizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement
    const body = document.body
    const docOverflow = root.scrollWidth - root.clientWidth > 2
    const bodyOverflow = body.scrollWidth - body.clientWidth > 2
    return docOverflow || bodyOverflow
  })
}
