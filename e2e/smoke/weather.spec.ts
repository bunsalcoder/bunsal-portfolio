import { expect, test } from '@playwright/test'
import { gotoDesktop, openApp, openWidgetCenter, setTheme } from '../helpers/os'
import {
  clearStoredWeather,
  mockOpenMeteoForecastFailure,
  mockOpenMeteoSuccess,
} from '../helpers/weather'

test.describe('Weather widget (Open-Meteo)', () => {
  test.beforeEach(async ({ page }) => {
    await clearStoredWeather(page)
  })

  test('shows empty state until a city is selected, then live mocked weather', async ({
    page,
  }) => {
    const mocks = await mockOpenMeteoSuccess(page, {
      temperature: 31.2,
      weatherCode: 2,
    })

    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--weather')
    await expect(widget).toBeVisible()
    await expect(widget.getByText('Set location')).toBeVisible()
    await expect(
      widget.getByText(/Choose a city or allow location access/i),
    ).toBeVisible()

    await widget.getByRole('button', { name: 'City' }).click()
    const setup = page.getByRole('dialog', { name: 'Choose weather location' })
    await expect(setup).toBeVisible()

    await setup.getByLabel('Search city').fill('Phnom')
    await expect(
      setup.getByRole('button', { name: /Phnom Penh/i }),
    ).toBeVisible()
    await setup.getByRole('button', { name: /Phnom Penh/i }).click()

    await expect(widget.getByText('Phnom Penh')).toBeVisible()
    await expect(widget.getByText('Partly cloudy')).toBeVisible()
    await expect(widget.getByText('31°')).toBeVisible()
    await expect(widget.getByText(/Humidity/i)).toBeVisible()
    await expect(widget.getByText(/km\/h/i)).toBeVisible()
    expect(mocks.forecastHits.length).toBeGreaterThan(0)
    expect(mocks.geocodeHits.length).toBeGreaterThan(0)

    await widget.locator('.weather-widget-body').click()
    const detail = page.getByRole('dialog', { name: 'Weather details' })
    await expect(detail).toBeVisible()
    await expect(detail.getByText('Hourly')).toBeVisible()
    await expect(detail.getByText('7-day')).toBeVisible()
    await expect(detail.getByText('Sunrise')).toBeVisible()
    await expect(detail.getByText('Sunset')).toBeVisible()
  })

  test('keeps cached weather and marks stale when refresh fails', async ({
    page,
  }) => {
    await mockOpenMeteoSuccess(page, { temperature: 28, weatherCode: 0 })
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--weather')
    await widget.getByRole('button', { name: 'City' }).click()
    const setup = page.getByRole('dialog', { name: 'Choose weather location' })
    await setup.getByLabel('Search city').fill('Tokyo')
    await setup.getByRole('button', { name: /Tokyo/i }).click()
    await expect(widget.getByText('28°')).toBeVisible()
    await expect(widget.getByText('Clear sky')).toBeVisible()

    await page.unrouteAll({ behavior: 'ignoreErrors' })
    await mockOpenMeteoForecastFailure(page, 503)

    await widget.getByRole('button', { name: 'Refresh weather' }).click()
    await expect(widget.getByText(/Cached|outdated/i)).toBeVisible()
    await expect(widget.getByText('28°')).toBeVisible()
  })

  test('persists Celsius/Fahrenheit preference from Settings', async ({
    page,
  }) => {
    await mockOpenMeteoSuccess(page, { temperature: 20, weatherCode: 3 })
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--weather')
    await widget.getByRole('button', { name: 'City' }).click()
    const setup = page.getByRole('dialog', { name: 'Choose weather location' })
    await setup.getByLabel('Search city').fill('Tokyo')
    await setup.getByRole('button', { name: /Tokyo/i }).click()
    await expect(widget.getByText('20°')).toBeVisible()

    const settings = await openApp(page, 'appearance')
    await settings.getByRole('button', { name: 'Widgets' }).click()
    await settings.getByRole('button', { name: '°F', exact: true }).click()
    await expect(
      settings.getByRole('button', { name: '°F', exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')

    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--weather').getByText('68°')).toBeVisible()

    await page.reload()
    await expect(page.locator('.os-desktop')).toBeVisible()
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--weather').getByText('68°')).toBeVisible()
  })

  test('remains readable in light and dark themes', async ({ page }) => {
    await mockOpenMeteoSuccess(page)
    await gotoDesktop(page)
    await openWidgetCenter(page)

    const widget = page.locator('.os-widget--weather')
    await widget.getByRole('button', { name: 'City' }).click()
    await page
      .getByRole('dialog', { name: 'Choose weather location' })
      .getByLabel('Search city')
      .fill('Phnom')
    await page.getByRole('button', { name: /Phnom Penh/i }).click()
    await expect(widget.getByText('Phnom Penh')).toBeVisible()

    await setTheme(page, 'light')
    await expect(page.locator('html')).not.toHaveClass(/dark/)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--weather')).toBeVisible()

    await setTheme(page, 'dark')
    await expect(page.locator('html')).toHaveClass(/dark/)
    await openWidgetCenter(page)
    await expect(page.locator('.os-widget--weather')).toBeVisible()
  })
})
