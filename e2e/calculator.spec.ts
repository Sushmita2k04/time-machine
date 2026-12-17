import { expect, readout, test } from './fixtures'

test.describe('calculator', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/calculator')
  })

  test('starts at 99% of light for a 3-year trip', async ({ page }) => {
    await expect(page.getByRole('slider', { name: 'Velocity' })).toHaveAttribute('aria-valuetext', '99.00% c')
    await expect(readout(page, 'Earth clock')).toHaveText('21.27 years')
  })

  test('moving the speed slider changes the numbers', async ({ page }) => {
    const slider = page.getByRole('slider', { name: 'Velocity' })
    await slider.focus()
    await page.keyboard.press('End')
    await expect(slider).toHaveAttribute('aria-valuetext', '99.99% c')
    await expect(readout(page, 'Earth clock')).toHaveText('212.1 years')
    await expect(page.getByRole('status').filter({ hasText: 'No ship can go this fast yet' })).toBeVisible()
  })

  test('the trip slider and speed buttons work together', async ({ page }) => {
    await page.getByRole('button', { name: 'Space station (ISS)' }).click()
    await expect(page.getByRole('button', { name: 'Space station (ISS)' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const trip = page.getByRole('slider', { name: 'Your trip' })
    await trip.focus()
    await page.keyboard.press('Home')
    await expect(readout(page, 'Your clock')).toHaveText('1 year')
    await expect(readout(page, 'Time gained')).toHaveText('10.3 ms')
  })
})
