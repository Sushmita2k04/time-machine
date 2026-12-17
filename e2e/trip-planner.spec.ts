import { expect, readout, test } from './fixtures'

test.describe('trip planner', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/trip-planner')
  })

  test('starts with a crew ship to Proxima Centauri at 99% of light', async ({ page }) => {
    await expect(readout(page, 'Trip for you')).toHaveText('221 days')
    await expect(readout(page, 'Trip on Earth')).toHaveText('4.29 years')
  })

  test('picking a place, speed and ship updates the trip', async ({ page }) => {
    await page.getByRole('button', { name: /^Mars\b/ }).click()
    await page.getByRole('button', { name: 'Parker Solar Probe' }).click()
    await expect(readout(page, 'Trip on Earth')).toHaveText('13.6 days')
    await page.getByRole('button', { name: 'Light sail chip' }).click()
    await expect(page.getByText(/Breakthrough Starshot/)).toBeVisible()
    await expect(page.getByText(/You fly to Mars at 192 km\/s/)).toBeVisible()
  })

  test('the speed slider never reaches zero', async ({ page }) => {
    const slider = page.getByRole('slider', { name: 'Velocity' })
    await slider.focus()
    await page.keyboard.press('Home')
    await expect(slider).toHaveValue('1')
    await expect(readout(page, 'Trip on Earth')).not.toHaveText('∞')
  })
})
