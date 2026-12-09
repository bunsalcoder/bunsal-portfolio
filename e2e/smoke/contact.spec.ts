import { expect, test } from '@playwright/test'
import { blockEmailJs, gotoDesktop, openApp } from '../helpers/os'

test.describe('Contact form', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
  })

  test('shows validation feedback for empty and invalid fields without EmailJS', async ({
    page,
  }) => {
    const emailJsHits = await blockEmailJs(page)
    const contact = await openApp(page, 'contact')

    const send = contact.getByRole('button', { name: 'Send Message' })
    // Smoke build injects dummy EmailJS env so validation + submit path is live.
    // If a reused preview was built without EmailJS, this skips the validation
    // assertions and still verifies the honest not-configured path.
    if ((await send.count()) === 0) {
      await expect(
        contact.getByText(/Message delivery is not connected yet/i),
      ).toBeVisible()
      expect(emailJsHits).toEqual([])
      return
    }

    await expect(
      contact.getByRole('heading', { name: 'Send a message' }),
    ).toBeVisible()

    // Submit button can sit below the form panel fold; trigger validation via
    // the form element so the test does not depend on scroll-into-view.
    const form = contact.locator('form.contact-form')
    await form.evaluate((node) => {
      ;(node as HTMLFormElement).requestSubmit()
    })
    await expect(contact.getByText('Full name is required.')).toBeVisible()
    await expect(contact.getByText('Email address is required.')).toBeVisible()
    await expect(contact.getByText('Subject is required.')).toBeVisible()
    await expect(contact.getByText('Message is required.')).toBeVisible()
    expect(emailJsHits).toEqual([])

    await contact.getByRole('textbox', { name: 'Full name *' }).fill('Smoke Tester')
    await contact
      .getByRole('textbox', { name: 'Email address *' })
      .fill('not-an-email')
    await contact
      .getByRole('textbox', { name: 'Subject *' })
      .fill('Smoke validation')
    await contact
      .getByRole('textbox', { name: 'Message *' })
      .fill('Long enough smoke message body.')
    await form.evaluate((node) => {
      ;(node as HTMLFormElement).requestSubmit()
    })

    await expect(contact.getByText('Enter a valid email address.')).toBeVisible()
    expect(emailJsHits).toEqual([])
    await expect(send).toBeAttached()
  })
})
