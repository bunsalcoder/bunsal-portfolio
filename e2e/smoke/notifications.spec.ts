import { expect, test, type Locator, type Page } from '@playwright/test'
import {
  blockEmailJs,
  clearStoredNotifications,
  gotoDesktop,
  mockEmailJsFailure,
  mockEmailJsSuccess,
  openApp,
  openNotificationCenter,
  setTheme,
} from '../helpers/os'

const SAFE_NAME = 'Smoke Tester'
const SAFE_EMAIL = 'smoke.tester@example.com'
const SAFE_SUBJECT = 'Notification smoke'
const SAFE_MESSAGE = 'Long enough smoke message body for Contact.'

async function fillValidContactForm(contact: Locator) {
  await contact.getByRole('textbox', { name: 'Full name *' }).fill(SAFE_NAME)
  await contact.getByRole('textbox', { name: 'Email address *' }).fill(SAFE_EMAIL)
  await contact.getByRole('textbox', { name: 'Subject *' }).fill(SAFE_SUBJECT)
  await contact.getByRole('textbox', { name: 'Message *' }).fill(SAFE_MESSAGE)
}

async function submitContactForm(contact: Locator) {
  const form = contact.locator('form.contact-form')
  await form.evaluate((node) => {
    ;(node as HTMLFormElement).requestSubmit()
  })
}

async function expectNoSensitiveContactLeak(page: Page, panel: Locator) {
  await expect(panel).not.toContainText(SAFE_EMAIL)
  await expect(panel).not.toContainText(SAFE_NAME)
  await expect(panel).not.toContainText(SAFE_SUBJECT)
  await expect(panel).not.toContainText(SAFE_MESSAGE)
  // Also check persisted payload never stores form fields.
  const stored = await page.evaluate(() =>
    localStorage.getItem('os-notifications'),
  )
  expect(stored ?? '').not.toContain(SAFE_EMAIL)
  expect(stored ?? '').not.toContain(SAFE_MESSAGE)
}

test.describe('Notification Center (real OS events)', () => {
  test.beforeEach(async ({ page }) => {
    await clearStoredNotifications(page)
    await gotoDesktop(page)
  })

  test('starts empty without demo seed notifications', async ({ page }) => {
    const panel = await openNotificationCenter(page)
    await expect(panel.getByText('No notifications')).toBeVisible()
    await expect(panel.getByText('Welcome to BUNSAL OS')).toHaveCount(0)
    await expect(panel.getByText('Featured work ready')).toHaveCount(0)
    await expect(panel.getByText('Resume available')).toHaveCount(0)
  })

  test('contact success creates one notification after EmailJS acceptance', async ({
    page,
  }) => {
    const emailJsHits = await mockEmailJsSuccess(page)
    const contact = await openApp(page, 'contact')
    const send = contact.getByRole('button', { name: 'Send Message' })
    test.skip(
      (await send.count()) === 0,
      'Smoke build missing EmailJS env; success path unavailable',
    )

    await fillValidContactForm(contact)
    await submitContactForm(contact)

    await expect(
      contact.getByRole('heading', { name: 'Message sent' }),
    ).toBeVisible()
    expect(emailJsHits.length).toBeGreaterThan(0)

    const panel = await openNotificationCenter(page)
    const items = panel.locator('.notification-item')
    await expect(items).toHaveCount(1)
    await expect(items.first().getByRole('heading', { name: 'Message sent' })).toBeVisible()
    await expect(items.first()).toContainText(/delivered successfully/i)
    await expectNoSensitiveContactLeak(page, panel)

    // Same success event must not duplicate.
    await expect(items).toHaveCount(1)
  })

  test('contact failure creates an actionable notification without form data', async ({
    page,
  }) => {
    const emailJsHits = await mockEmailJsFailure(page, 500)
    const contact = await openApp(page, 'contact')
    const send = contact.getByRole('button', { name: 'Send Message' })
    test.skip(
      (await send.count()) === 0,
      'Smoke build missing EmailJS env; failure path unavailable',
    )

    await fillValidContactForm(contact)
    await submitContactForm(contact)

    await expect(contact.getByRole('alert')).toBeVisible()
    expect(emailJsHits.length).toBeGreaterThan(0)

    const panel = await openNotificationCenter(page)
    const items = panel.locator('.notification-item')
    await expect(items).toHaveCount(1)
    await expect(
      items.first().getByRole('heading', { name: 'Message not sent' }),
    ).toBeVisible()
    await expectNoSensitiveContactLeak(page, panel)
  })

  test('network abort failure notifies once and clear-all / dismiss work', async ({
    page,
  }) => {
    const emailJsHits = await blockEmailJs(page)
    const contact = await openApp(page, 'contact')
    const send = contact.getByRole('button', { name: 'Send Message' })
    test.skip(
      (await send.count()) === 0,
      'Smoke build missing EmailJS env; network failure path unavailable',
    )

    await fillValidContactForm(contact)
    await submitContactForm(contact)
    await expect(contact.getByRole('alert')).toBeVisible()
    expect(emailJsHits.length).toBeGreaterThan(0)

    // Second submit → second distinct failure event (not a duplicate of the first).
    await submitContactForm(contact)
    await expect(contact.getByRole('alert')).toBeVisible()

    let panel = await openNotificationCenter(page)
    let items = panel.locator('.notification-item')
    await expect(items).toHaveCount(2)

    await items
      .first()
      .getByRole('button', { name: /^Dismiss / })
      .click()
    await expect(panel.locator('.notification-item')).toHaveCount(1)

    await panel.getByRole('button', { name: 'Clear All' }).click()
    await expect(panel.getByText('No notifications')).toBeVisible()

    // Close and reopen — empty state persists.
    await page.keyboard.press('Escape')
    await expect(page.locator('.notification-center')).toHaveCount(0)
    panel = await openNotificationCenter(page)
    await expect(panel.getByText('No notifications')).toBeVisible()
    items = panel.locator('.notification-item')
    await expect(items).toHaveCount(0)
  })

  test('theme switch keeps notification center readable', async ({ page }) => {
    const emailJsHits = await mockEmailJsSuccess(page)
    const contact = await openApp(page, 'contact')
    const send = contact.getByRole('button', { name: 'Send Message' })
    test.skip(
      (await send.count()) === 0,
      'Smoke build missing EmailJS env; theme + notification check skipped',
    )

    await fillValidContactForm(contact)
    await submitContactForm(contact)
    await expect(
      contact.getByRole('heading', { name: 'Message sent' }),
    ).toBeVisible()
    expect(emailJsHits.length).toBeGreaterThan(0)

    await setTheme(page, 'light')
    const panel = await openNotificationCenter(page)
    await expect(
      panel.getByRole('heading', { name: 'Message sent' }),
    ).toBeVisible()
    await expect(panel).toBeVisible()

    await setTheme(page, 'dark')
    // Theme panel may close NC; reopen if needed.
    if ((await page.locator('.notification-center').count()) === 0) {
      await openNotificationCenter(page)
    }
    await expect(page.locator('.notification-center')).toBeVisible()
    await expect(
      page
        .locator('.notification-center')
        .getByRole('heading', { name: 'Message sent' }),
    ).toBeVisible()
  })

  test('validation errors do not create notifications', async ({ page }) => {
    await blockEmailJs(page)
    const contact = await openApp(page, 'contact')
    const send = contact.getByRole('button', { name: 'Send Message' })
    test.skip(
      (await send.count()) === 0,
      'Smoke build missing EmailJS env; validation path unavailable',
    )

    await submitContactForm(contact)
    await expect(contact.getByText('Full name is required.')).toBeVisible()

    const panel = await openNotificationCenter(page)
    await expect(panel.getByText('No notifications')).toBeVisible()
  })
})
