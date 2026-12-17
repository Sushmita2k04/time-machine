import { disableWebGL, expect, pretendGraphicsCard, readout, test } from './fixtures'

test.describe('black hole page', () => {
  test('draws the 3D view when a graphics card is present', async ({ page }) => {
    await pretendGraphicsCard(page)
    await page.goto('/black-hole')
    await expect(page.locator('canvas').last()).toBeVisible()
    await expect(page.getByRole('button', { name: 'Zoom in' })).toBeVisible()
    await expect(page.getByText(/^Quality: (High|Lite)$/)).toBeVisible()
  })

  test('shows the drawing when WebGL only runs in slow software mode', async ({ page }) => {
    // Headless Chrome has no graphics card, so this is the real software case.
    await page.goto('/black-hole')
    await expect(page.getByRole('img', { name: /Drawing of a black hole/ })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Zoom in' })).toHaveCount(0)
  })

  test('shows a drawing instead when WebGL is missing', async ({ page }) => {
    await disableWebGL(page)
    await page.goto('/black-hole')
    await expect(page.getByRole('img', { name: /Drawing of a black hole/ })).toBeVisible()
    await expect(
      page.getByText("This device can't draw the 3D view smoothly, so here is a drawing instead."),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Zoom in' })).toHaveCount(0)
  })

  test('drop a clock: presets and slider change the slowdown', async ({ page }) => {
    await disableWebGL(page)
    await page.goto('/black-hole')
    await page.getByRole('button', { name: 'Interstellar' }).click()
    await expect(readout(page, 'Time runs slower by')).toHaveText('×61,362')
    await expect(readout(page, '1 hour at the clock =')).toHaveText('7.00 yearson Earth')

    const slider = page.getByRole('slider', { name: 'Clock height' })
    await slider.focus()
    await page.keyboard.press('Home')
    await expect(readout(page, 'Time runs slower by')).toHaveText('×1.00')
    await expect(page.getByRole('button', { name: 'Interstellar' })).toHaveAttribute('aria-pressed', 'false')
  })

  test('the two clocks tick, and Restart sets them back to zero', async ({ page }) => {
    await disableWebGL(page)
    await page.goto('/black-hole')
    const near = page
      .getByText('Near the black hole', { exact: true })
      .locator('xpath=following-sibling::*[1]')
    await expect(near).not.toHaveText('0 s')
    await page.getByRole('button', { name: 'Restart clocks' }).click()
    await expect(near).toHaveText(/^0(\.\d+)? s$|ms$/)
  })
})
