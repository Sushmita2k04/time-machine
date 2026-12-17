import { disableWebGL, expect, test } from './fixtures'

test.describe('home page', () => {
  test('shows the black hole drawing straight away', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('img', { name: /Drawing of a black hole/ })).toBeVisible()
    await expect(page.getByText('+38.5 µs')).toBeVisible()
  })

  test('works without WebGL too', async ({ page }) => {
    await disableWebGL(page)
    await page.goto('/')
    await expect(page.getByRole('img', { name: /Drawing of a black hole/ })).toBeVisible()
    await page.waitForTimeout(2000)
    await expect(page.locator('canvas')).toHaveCount(1) // only the starfield
  })
})

test.describe('science page', () => {
  test('links to the tools it talks about', async ({ page }) => {
    await page.goto('/science')
    await page.getByRole('link', { name: 'Drop a clock into a black hole' }).click()
    await expect(page.getByRole('heading', { name: 'Drop a clock' })).toBeVisible()
  })
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('numbers still update, without animation', async ({ page }) => {
    await page.goto('/calculator')
    await page.getByRole('button', { name: '50% of light' }).click()
    await expect(
      page.getByText('Earth clock', { exact: true }).locator('xpath=following-sibling::*[1]'),
    ).toHaveText('3.46 years')
    await page.goto('/black-hole')
    await expect(page.getByRole('button', { name: 'Auto spin' })).toHaveCount(0)
  })
})
