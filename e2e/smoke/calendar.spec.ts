import { expect, test } from '@playwright/test'
import {
  clearCalendarStore,
  seedCalendarStore,
  seedCalendarWidgetVisible,
} from '../helpers/calendar'
import {
  gotoDesktop,
  hasUnexpectedHorizontalOverflow,
  openApp,
  openWidgetCenter,
  setTheme,
} from '../helpers/os'

test.describe('Calendar widget', () => {
  test.beforeEach(async ({ page }) => {
    await clearCalendarStore(page)
    await seedCalendarWidgetVisible(page)
  })

  test('shows the current month grid with today highlighted', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--calendar')
    await expect(widget).toBeVisible()
    await expect(widget.getByText('Calendar')).toBeVisible()
    await expect(widget.locator('.calendar-grid')).toBeVisible()
    await expect(widget.locator('.calendar-day--today')).toHaveCount(1)
    await expect(widget.getByText('No personal events yet')).toBeVisible()
  })

  test('creates, edits, deletes, and persists events across reload', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--calendar')

    await widget.getByRole('button', { name: 'Event', exact: true }).click()
    const detail = widget.getByRole('dialog', { name: 'Calendar details' })
    await expect(detail).toBeVisible()
    await expect(detail.getByText('New event')).toBeVisible()

    await detail.getByLabel('Title', { exact: true }).fill('Portfolio review')
    await detail.getByLabel('Start time', { exact: true }).fill('09:30')
    await detail.getByLabel('End time', { exact: true }).fill('10:15')
    await detail.getByLabel('Notes', { exact: true }).fill('Local only')
    await detail.getByRole('button', { name: 'Add event' }).click()

    await expect(detail.getByText('Portfolio review')).toBeVisible()
    await expect(detail.getByText(/9:30/i)).toBeVisible()

    await detail.getByRole('button', { name: 'Edit' }).click()
    await expect(detail.getByText('Edit event')).toBeVisible()
    await detail.getByLabel('Title').fill('Portfolio review sync')
    await detail.getByRole('button', { name: 'Save' }).click()
    await expect(detail.getByText('Portfolio review sync')).toBeVisible()

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    const restored = page.locator('.os-widget--calendar')
    await restored.getByRole('button', { name: 'Details' }).click()
    const restoredDetail = restored.getByRole('dialog', {
      name: 'Calendar details',
    })
    await expect(restoredDetail.getByText('Portfolio review sync')).toBeVisible()

    await restoredDetail
      .getByRole('button', { name: 'Delete Portfolio review sync' })
      .click()
    await expect(
      restoredDetail.getByText('Portfolio review sync'),
    ).toHaveCount(0)
    await expect(
      restoredDetail.getByText('No events on this day.'),
    ).toBeVisible()

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    const afterDelete = page.locator('.os-widget--calendar')
    await afterDelete.getByRole('button', { name: 'Details' }).click()
    await expect(
      afterDelete
        .getByRole('dialog', { name: 'Calendar details' })
        .getByText('Portfolio review sync'),
    ).toHaveCount(0)
  })

  test('rejects invalid end-before-start times in the editor', async ({
    page,
  }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--calendar')
    await widget.getByRole('button', { name: 'Event', exact: true }).click()
    const detail = widget.getByRole('dialog', { name: 'Calendar details' })

    await detail.getByLabel('Title', { exact: true }).fill('Bad range')
    await detail.getByLabel('Start time', { exact: true }).fill('16:00')
    await detail.getByLabel('End time', { exact: true }).fill('15:00')
    await detail.getByRole('button', { name: 'Add event' }).click()

    await expect(
      detail.getByText('End time must be at or after start time.'),
    ).toBeVisible()
    await expect(detail.getByText('Bad range')).toHaveCount(0)
  })

  test('navigates months and uses Today shortcut', async ({ page }) => {
    await gotoDesktop(page)
    await openWidgetCenter(page)
    const widget = page.locator('.os-widget--calendar')
    await widget.getByRole('button', { name: 'Details' }).click()
    const detail = widget.getByRole('dialog', { name: 'Calendar details' })

    const initialTitle = (await detail.locator('.type-window').first().textContent()) ?? ''
    await detail.getByRole('button', { name: 'Next month' }).click()
    const nextTitle = (await detail.locator('.type-window').first().textContent()) ?? ''
    expect(nextTitle).not.toBe(initialTitle)

    await detail.getByRole('button', { name: 'Today' }).click()
    await expect(detail.locator('.type-window').first()).toHaveText(initialTitle)
    await expect(detail.locator('.calendar-day--today')).toHaveCount(1)
  })

  test('toggles from System Settings and keeps light/dark readability', async ({
    page,
  }) => {
    await seedCalendarStore(page, [])
    await gotoDesktop(page)

    const settings = await openApp(page, 'appearance')
    await settings.getByRole('button', { name: 'Widgets' }).click()
    const calendarToggle = settings.getByRole('switch', {
      name: 'Calendar widget',
    })
    await calendarToggle.click()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--calendar')).toHaveCount(0)
    await page.keyboard.press('Escape')

    await calendarToggle.click()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--calendar')).toBeVisible()

    await setTheme(page, 'light')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--calendar')).toBeVisible()

    await setTheme(page, 'dark')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--calendar')).toBeVisible()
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
      await expect(page.locator('.os-widget--calendar')).toBeVisible()
      expect(await hasUnexpectedHorizontalOverflow(page)).toBe(false)
    }
  })
})
