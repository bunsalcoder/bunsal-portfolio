import { expect, test } from '@playwright/test'
import {
  attachDiagnostics,
  blockEmailJs,
  gotoDesktop,
  openMobileApp,
} from '../helpers/os'

test.describe('Mobile portfolio apps (BUN-053)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await gotoDesktop(page)
  })

  test('opens all six portfolio apps with mobile layouts', async ({ page }) => {
    const diagnostics = attachDiagnostics(page)

    for (const key of [
      'about',
      'projects',
      'experience',
      'skills',
      'resume',
      'contact',
    ] as const) {
      await openMobileApp(page, key)
      const frame = page.locator(`[data-os-mobile-app="${key}"]`)
      await expect(frame).toBeVisible()
      await expect(frame).toHaveAttribute('data-active', 'true')
      await expect(frame.locator('.os-mapp-scroll').first()).toBeVisible()
      await expect(page.locator('.os-window')).toHaveCount(0)
      await page.getByRole('button', { name: 'Home', exact: true }).click()
      await expect(
        page.getByRole('navigation', { name: 'Mobile Dock' }),
      ).toBeVisible()
    }

    diagnostics.assertClean()
  })

  test('About Me shows profile and cross-app jumps', async ({ page }) => {
    await openMobileApp(page, 'about')
    const about = page.locator('[data-os-mobile-app="about"]')
    await expect(about.getByRole('heading', { name: 'Bunsal', level: 2 })).toBeVisible()
    await expect(
      about.locator('.os-mapp-role', { hasText: 'Full-Stack Developer' }),
    ).toBeVisible()
    await about.getByRole('button', { name: 'Projects', exact: true }).click()
    await expect(page.locator('[data-os-mobile-app="projects"]')).toHaveAttribute(
      'data-active',
      'true',
    )
  })

  test('Projects list opens detail and returns', async ({ page }) => {
    await openMobileApp(page, 'projects')
    const projects = page.locator('[data-os-mobile-app="projects"]')
    await expect(projects.getByRole('heading', { name: 'Selected work' })).toBeVisible()

    const firstCard = projects.locator('.os-mapp-project-card').first()
    await expect(firstCard).toBeVisible()
    const title = (await firstCard.locator('.os-mapp-project-title').textContent())?.trim()
    expect(title).toBeTruthy()
    await firstCard.click()
    await expect(
      projects.getByRole('heading', { name: title!, level: 2 }),
    ).toBeVisible()
    await projects.getByRole('button', { name: 'Projects', exact: true }).click()
    await expect(projects.getByRole('heading', { name: 'Selected work' })).toBeVisible()
  })

  test('Experience timeline expands a role', async ({ page }) => {
    await openMobileApp(page, 'experience')
    const experience = page.locator('[data-os-mobile-app="experience"]')
    await expect(experience.getByRole('heading', { name: 'Career' })).toBeVisible()
    const expand = experience.getByRole('button', { name: /Show responsibilities|Hide details/ }).first()
    if ((await expand.getAttribute('aria-expanded')) !== 'true') {
      await expand.click()
    }
    await expect(expand).toHaveAttribute('aria-expanded', 'true')
    await expect(
      experience.getByRole('heading', { name: /Responsibilities|Technologies used/ }).first(),
    ).toBeVisible()
  })

  test('Skills categories and related project deep link', async ({ page }) => {
    await openMobileApp(page, 'skills')
    const skills = page.locator('[data-os-mobile-app="skills"]')
    await expect(skills.getByRole('heading', { name: 'Tech Stack', level: 2 })).toBeVisible()
    await expect(skills.getByRole('heading', { name: 'Core stack' })).toBeVisible()
    // Prefer a catalog tech with public project links (not only Experience).
    await skills
      .locator('.os-mapp-skill-group')
      .filter({ has: page.getByRole('heading', { name: 'Programming Languages' }) })
      .getByRole('button', { name: 'TypeScript' })
      .click()
    await expect(skills.getByRole('button', { name: 'Tech Stack' })).toBeVisible()
    const relatedProject = skills
      .getByRole('button')
      .filter({ has: page.locator('.os-mapp-related-name', { hasText: /Rean/i }) })
      .first()
    await expect(relatedProject).toBeVisible()
    await relatedProject.click()
    await expect(page.locator('[data-os-mobile-app="projects"]')).toHaveAttribute(
      'data-active',
      'true',
    )
  })

  test('Resume shows download or honest unavailable state', async ({ page }) => {
    await openMobileApp(page, 'resume')
    const resume = page.locator('[data-os-mobile-app="resume"]')
    await expect(resume.getByRole('heading', { name: /Resume/ })).toBeVisible()
    const download = resume.getByRole('link', { name: /Download PDF/ })
    const missing = resume.getByText(/Resume PDF is unavailable right now/)
    await expect(download.or(missing)).toBeVisible()
  })

  test('Contact validates required fields without claiming delivery', async ({
    page,
  }) => {
    await blockEmailJs(page)
    await openMobileApp(page, 'contact')
    const contact = page.locator('[data-os-mobile-app="contact"]')
    await expect(
      contact.getByRole('link', { name: 'hul.bunsal@gmail.com' }),
    ).toBeVisible()

    const sendBtn = contact.getByRole('button', { name: 'Send Message' })
    if ((await sendBtn.count()) > 0) {
      await contact.getByLabel('Full name *').fill('A')
      await sendBtn.click()
      await expect(contact.getByRole('alert').first()).toBeVisible()
      await expect(contact.getByText('Message sent')).toHaveCount(0)
    } else {
      await expect(
        contact.getByRole('link', { name: /Email hul\.bunsal@gmail\.com/ }),
      ).toBeVisible()
    }
  })

  test('no horizontal overflow at common phone widths', async ({ page }) => {
    for (const width of [360, 375, 390, 430]) {
      await page.setViewportSize({ width, height: 844 })
      await gotoDesktop(page)
      await openMobileApp(page, 'about')
      const overflow = await page.evaluate(() => {
        const root = document.documentElement
        return root.scrollWidth > root.clientWidth + 1
      })
      expect(overflow, `overflow at ${width}px`).toBe(false)
      await page.getByRole('button', { name: 'Home', exact: true }).click()
    }
  })

  test('desktop shell still uses window chrome at 1280px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await gotoDesktop(page)
    await expect(page.locator('.os-desktop')).toBeVisible()
    await expect(page.locator('.os-mobile-shell')).toHaveCount(0)
    await page
      .getByRole('navigation', { name: 'Dock' })
      .getByRole('button', { name: 'About Me', exact: true })
      .click()
    await expect(page.locator('.os-window[aria-label="About Me"]')).toBeVisible()
    await expect(page.locator('.os-mapp-scroll')).toHaveCount(0)
  })
})
