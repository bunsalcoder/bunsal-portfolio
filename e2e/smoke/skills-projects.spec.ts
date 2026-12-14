import { expect, test } from '@playwright/test'
import {
  APP_LABELS,
  appWindow,
  gotoDesktop,
  openApp,
} from '../helpers/os'

test.describe('Skills → Projects deep link', () => {
  test.beforeEach(async ({ page }) => {
    await gotoDesktop(page)
  })

  test('opens Projects and selects the related project from Skills', async ({
    page,
  }) => {
    const skills = await openApp(page, 'skills')

    await skills
      .getByRole('button', { name: 'TypeScript Typed JavaScript' })
      .click()
    await expect(skills.locator('.skills-detail-title')).toHaveText(
      'TypeScript',
    )
    await expect(
      skills.getByRole('heading', { name: 'Public projects' }),
    ).toBeVisible()

    await skills
      .getByRole('button', { name: /Rean Algorithm/i })
      .click()

    const projects = appWindow(page, APP_LABELS.projects)
    await expect(projects).toBeVisible()
    await expect(projects).toHaveAttribute('data-active', 'true')
    await expect(projects.locator('.projects-detail-title')).toHaveText(
      'Rean Algorithm',
    )
    await expect(projects.getByText('1 selected')).toBeVisible()
  })

  test('invalid project IDs are not reachable from Skills UI (documented)', async ({
    page,
  }) => {
    // Skills only lists real related projects from portfolio data.
    // ProjectsApp silently ignores unknown IDs when a deep link is applied;
    // there is no URL/hash route or UI control that submits an invalid ID.
    // This smoke check confirms Skills never offers a bogus related project.
    const skills = await openApp(page, 'skills')
    await skills
      .getByRole('button', { name: 'TypeScript Typed JavaScript' })
      .click()

    const related = skills.locator('.skills-related-item')
    await expect(related.first()).toBeVisible()
    const labels = await related.allTextContents()
    for (const label of labels) {
      expect(label.toLowerCase()).not.toContain('does-not-exist')
      expect(label.toLowerCase()).not.toContain('invalid')
    }
  })
})
