import { expect, test } from '@playwright/test'
import {
  seedFocusTimerRunningSession,
  seedFocusTimerWidgetVisible,
} from '../helpers/focusTimer'
import {
  clearStoredNotifications,
  gotoDesktop,
  hasUnexpectedHorizontalOverflow,
  openApp,
  openNotificationCenter,
  openWidgetCenter,
  setTheme,
} from '../helpers/os'

test.describe('Focus Timer widget', () => {
  test.beforeEach(async ({ page }) => {
    await seedFocusTimerWidgetVisible(page)
    await clearStoredNotifications(page)
  })

  test('shows compact mode, countdown, and session count', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--focus-timer')
    await widget.scrollIntoViewIfNeeded()
    await expect(widget).toBeVisible()
    await expect(widget.getByText('Focus Timer')).toBeVisible()
    await expect(widget.getByText('Focus', { exact: true }).first()).toBeVisible()
    await expect(widget.getByText(/focus session/i)).toBeVisible()
    await expect(widget.getByText('25:00')).toBeVisible()
    await expect(widget.getByRole('button', { name: 'Start' })).toBeVisible()
    await expect(
      widget.getByRole('button', { name: 'Reset timer' }),
    ).toBeVisible()
  })

  test('starts, pauses, resumes, and resets from compact controls', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--focus-timer')
    await widget.scrollIntoViewIfNeeded()

    await widget.getByRole('button', { name: 'Start' }).click()
    await expect(widget.getByRole('button', { name: 'Pause' })).toBeVisible()
    await expect(widget.getByText(/24:\d{2}/)).toBeVisible()

    await widget.getByRole('button', { name: 'Pause' }).click()
    await expect(widget.getByRole('button', { name: 'Resume' })).toBeVisible()

    await widget.getByRole('button', { name: 'Resume' }).click()
    await expect(widget.getByRole('button', { name: 'Pause' })).toBeVisible()

    await widget.getByRole('button', { name: 'Reset timer' }).click()
    await expect(widget.getByRole('button', { name: 'Start' })).toBeVisible()
    await expect(widget.getByText('25:00')).toBeVisible()
  })

  test('expands details with modes, stats, durations, and notifications', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--focus-timer')
    await widget.scrollIntoViewIfNeeded()
    await widget.locator('.focus-timer-body').click()

    const detail = page.getByRole('dialog', { name: 'Focus Timer details' })
    await expect(detail).toBeVisible()
    await expect(detail.getByRole('tab', { name: 'Focus' })).toBeVisible()
    await expect(detail.getByRole('tab', { name: 'Short Break' })).toBeVisible()
    await expect(detail.getByRole('tab', { name: 'Long Break' })).toBeVisible()
    await expect(detail.getByText('Session', { exact: true })).toBeVisible()
    await expect(detail.getByText('Durations', { exact: true })).toBeVisible()
    await expect(
      detail.getByText('Notifications', { exact: true }),
    ).toBeVisible()

    await detail.getByRole('tab', { name: 'Short Break' }).click()
    await expect(detail.getByText('05:00')).toBeVisible()
    await expect(widget.getByText(/0 focus sessions completed/i)).toBeVisible()
  })

  test('customizes durations and persists across reload', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--focus-timer')
    await widget.scrollIntoViewIfNeeded()
    await widget.locator('.focus-timer-body').click()
    const detail = page.getByRole('dialog', { name: 'Focus Timer details' })

    await detail.locator('input').nth(0).fill('1')
    await detail.locator('input').nth(1).fill('2')
    await detail.locator('input').nth(2).fill('3')
    await detail.locator('input').nth(3).fill('2')
    await detail.getByRole('button', { name: 'Save durations' }).click()

    await expect(detail.getByText('01:00')).toBeVisible()
    await page.keyboard.press('Escape')

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    const widgetAgain = page.locator('.os-widget--focus-timer')
    await widgetAgain.scrollIntoViewIfNeeded()
    await expect(widgetAgain.getByText('01:00')).toBeVisible()
  })

  test('persists visibility toggle from System Settings', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--focus-timer')).toBeVisible()

    const settings = await openApp(page, 'appearance')
    await settings.getByRole('button', { name: 'Widgets' }).click()
    const toggle = settings.getByRole('switch', { name: 'Focus Timer widget' })
    await toggle.click()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--focus-timer')).toHaveCount(0)
    await page.keyboard.press('Escape')

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--focus-timer')).toHaveCount(0)
    await page.keyboard.press('Escape')

    const settingsAgain = await openApp(page, 'appearance')
    await settingsAgain.getByRole('button', { name: 'Widgets' }).click()
    await settingsAgain
      .getByRole('switch', { name: 'Focus Timer widget' })
      .click()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--focus-timer')).toBeVisible()
  })

  test('reloads an active session without resetting the countdown', async ({
    page,
  }) => {
    await seedFocusTimerRunningSession(page, {
      remainingMs: 90_000,
      runId: 'smoke-reload-run',
    })
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--focus-timer')
    await widget.scrollIntoViewIfNeeded()
    await expect(widget.getByRole('button', { name: 'Pause' })).toBeVisible()
    await expect(widget.getByText(/01:\d{2}/)).toBeVisible()

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    const widgetAgain = page.locator('.os-widget--focus-timer')
    await widgetAgain.scrollIntoViewIfNeeded()
    await expect(widgetAgain.getByRole('button', { name: 'Pause' })).toBeVisible()
    await expect(widgetAgain.getByText(/0?1:\d{2}|00:\d{2}/)).toBeVisible()
    await expect(widgetAgain.getByText('25:00')).toHaveCount(0)
  })

  test('reconciles an expired deadline once and notifies Notification Center', async ({
    page,
  }) => {
    await seedFocusTimerRunningSession(page, {
      remainingMs: -5_000,
      runId: 'smoke-expired-run',
    })
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--focus-timer')
    await widget.scrollIntoViewIfNeeded()
    await expect(widget.getByText(/1 focus session/i)).toBeVisible()
    await expect(widget.getByText('Short Break')).toBeVisible()
    await expect(widget.getByRole('button', { name: 'Start' })).toBeVisible()

    await page.keyboard.press('Escape')
    const panel = await openNotificationCenter(page)
    await expect(panel.getByText('Focus complete')).toBeVisible()
    await expect(panel.getByText(/short break/i)).toBeVisible()

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    const widgetAgain = page.locator('.os-widget--focus-timer')
    await widgetAgain.scrollIntoViewIfNeeded()
    // Stats stay counted; smoke init clears NC storage on navigation, so a
    // duplicate completion must not reappear in a fresh empty center.
    await expect(widgetAgain.getByText(/1 focus session/i)).toBeVisible()
    await page.keyboard.press('Escape')
    await openNotificationCenter(page)
    await expect(page.getByText('Focus complete')).toHaveCount(0)
  })

  test('remains readable in light and dark themes', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--focus-timer')
    await widget.scrollIntoViewIfNeeded()
    await expect(widget).toBeVisible()

    await setTheme(page, 'light')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await openWidgetCenter(page)
    await widget.scrollIntoViewIfNeeded()
    await expect(widget).toBeVisible()
    await expect(widget.getByText('25:00')).toBeVisible()

    await setTheme(page, 'dark')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await openWidgetCenter(page)
    await widget.scrollIntoViewIfNeeded()
    await expect(widget).toBeVisible()
  })

  test('keeps a compact responsive layout without H-overflow', async ({
    page,
  }) => {
    // Widget Center is desktop chrome; mobile uses the dedicated OS shell.
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(viewport)
      await gotoDesktop(page)
      await openWidgetCenter(page)
      const widget = page.locator('.os-widget--focus-timer')
      await widget.scrollIntoViewIfNeeded()
      await expect(widget).toBeVisible()
      expect(await hasUnexpectedHorizontalOverflow(page)).toBe(false)
    }
  })
})
