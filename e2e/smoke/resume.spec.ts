import { expect, test } from '@playwright/test'
import { gotoDesktop, openApp, RESUME_PDF_PATH } from '../helpers/os'

test.describe('Resume', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
  })

  test('renders the document area and serves the local PDF when present', async ({
    page,
    request,
  }) => {
    const resume = await openApp(page, 'resume')
    await expect(resume.locator('.resume-title')).toHaveText('Resume')
    await expect(
      resume.getByRole('toolbar', { name: 'Resume tools' }),
    ).toBeVisible()

    const pdfResponse = await request.get(RESUME_PDF_PATH)
    expect(
      pdfResponse.status(),
      `Expected local Resume PDF at ${RESUME_PDF_PATH} for a complete smoke run.`,
    ).toBe(200)
    expect(pdfResponse.headers()['content-type'] ?? '').toMatch(/pdf|octet-stream/i)

    await expect(resume.locator('iframe.resume-frame')).toBeVisible({
      timeout: 15_000,
    })
  })

  test('shows a polished empty state when the PDF is unreachable', async ({
    page,
  }) => {
    await page.route('**/docs/**/*.pdf', async (route) => {
      await route.fulfill({
        status: 404,
        contentType: 'text/plain',
        body: 'missing',
      })
    })

    const resume = await openApp(page, 'resume')
    await expect(
      resume.getByText('Resume preview unavailable'),
    ).toBeVisible({ timeout: 15_000 })
    await expect(resume.getByRole('button', { name: 'Retry' })).toBeVisible()
    await expect(resume.locator('iframe.resume-frame')).toHaveCount(0)
    await expect(resume.locator('.resume-paper')).toHaveCount(0)
  })
})
