import { expect, test } from '@playwright/test'

test('island tour, chapter details and project links', async ({ page }) => {
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Start Tour').click()
  await button('Meet Bunsal').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('University of Puthisastra')
  await page.keyboard.press('Escape')
  await page.keyboard.press('ArrowRight')
  await button('Browse Skills').click()
  await button('Backend').click()
  await expect(dialog).toContainText('Spring Boot')
  await expect(dialog).not.toContainText('Tailwind CSS')
  await dialog.getByRole('searchbox').fill('Laravel')
  await expect(dialog).toContainText('Laravel')
  await expect(dialog).not.toContainText('Spring Boot')
  await button('Close').click()
  await page.keyboard.press('Control+k')
  await page.getByRole('searchbox').fill('Rean')
  await page.keyboard.press('Enter')
  await button('Rean Docker').click()
  await expect(dialog.getByRole('link', { name: 'Live Demo' })).toHaveAttribute('href', /rean-docker\//)
  await button('Close').click()
  await button('Go to Experience').click()
  await button('See My Career').click()
  await expect(dialog).toContainText('Metathought Technology')
  await dialog.getByRole('button', { name: /LTlabs/ }).click()
  await expect(dialog.getByRole('article')).toContainText('Junior Software Engineer')
  await button('Close').click()
  await button('Go to Résumé').click()
  await button('View Résumé').click()
  await expect(dialog).toContainText('Mango Byte')
  await button('Close').click()
  await button('Go to Contact').click()
  await button('Contact Me').click()
  await expect(dialog.getByRole('link', { name: 'hul.bunsal@gmail.com' })).toHaveAttribute('href', 'mailto:hul.bunsal@gmail.com')
})

test('mobile map, orbit, day and night', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Visit About' }).click()
  await expect(page.getByRole('heading', { name: 'About me.' })).toBeVisible()
  await page.getByRole('button', { name: 'Free Orbit' }).click()
  await expect(page.getByRole('button', { name: 'Exit Orbit' })).toBeVisible()
  for (const name of ['Zoom In', 'Zoom Out', 'Reset Camera']) {
    await page.getByRole('button', { name }).click()
  }
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Switch To Night' }).click()
  await expect(page.getByRole('main')).toHaveClass(/night/)
  await page.getByRole('button', { name: 'Switch To Day' }).click()
  await expect(page.getByRole('main')).not.toHaveClass(/night/)
})

test('the focused building itself opens its details', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Visit Skills' }).click()
  await expect(page.getByRole('button', { name: 'Browse Skills' })).toBeVisible()
  const canvas = page.locator('.island-stage canvas')
  const { width, height } = await canvas.evaluate(el => el.getBoundingClientRect().toJSON())
  await canvas.click({ position: { x: width * .655, y: height * .51 } })
  await expect(page.getByRole('dialog', { name: 'Tech stack' })).toBeVisible()
})

test('place banners open their matching panel and stay clear of navigation', async ({ page }) => {
  await page.goto('/')
  const stops = [
    ['About', 'Bunsal’s Studio', 'About me'],
    ['Skills', 'Tech Observatory', 'Tech stack'],
    ['Projects', 'Project Arcade', 'Selected work'],
    ['Experience', 'Clocktower Station', 'Experience'],
    ['Résumé', 'Archive Pavilion', 'My résumé'],
    ['Contact', 'Harbor Beacon', 'Get in touch'],
  ]
  for (const [label, place, title] of stops) {
    await page.getByRole('button', { name: `Go to ${label}` }).click()
    const banner = page.getByRole('button', { name: `Explore ${place}` })
    await expect(banner).toBeInViewport()
    await banner.click()
    await expect(page.getByRole('dialog', { name: title })).toBeVisible()
    await page.keyboard.press('Escape')
  }
  await page.getByRole('button', { name: 'Island Overview' }).click()
  await expect(page.locator('.place-banner')).toHaveCount(0)
})

test('the pier greeting cycles and stays out of dialogs and free orbit', async ({ page }) => {
  await page.goto('/')
  const speech = page.locator('.host-speech span')
  await expect(speech).toHaveText('Hi, I’m Bunsal!')
  await expect(speech).toBeHidden()
  await expect(speech).toContainText('Phnom Penh')
  await page.getByRole('button', { name: 'Go to Contact' }).click()
  await expect(speech).toHaveText('Have a project? Let’s talk!')
  await expect(speech).toBeInViewport({ ratio: 1 })
  await page.getByRole('button', { name: 'Explore Harbor Beacon' }).click()
  await expect(speech).toBeHidden()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Free Orbit' }).click()
  await expect(speech).toBeHidden()
})

test('visitors without WebGL can still navigate the portfolio', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, options: unknown) {
        return type === 'webgl2' ? null : original.call(this, type, options)
      },
    })
  })
  await page.goto('/')
  await expect(page.locator('.island-stage.still')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Free Orbit' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'About', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'About me' })).toBeVisible()
})
