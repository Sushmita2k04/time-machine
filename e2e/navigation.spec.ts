import { expect, test } from './fixtures'

const pages = [
  { path: '/', link: 'Home', heading: 'Jump into the future' },
  { path: '/calculator', link: 'Calculator', heading: 'How far into the future?' },
  { path: '/black-hole', link: 'Black hole', heading: 'Black hole' },
  { path: '/trip-planner', link: 'Trip planner', heading: 'Where do you want to go?' },
  { path: '/science', link: 'Science', heading: 'The science' },
]

test.describe('every page', () => {
  for (const { path, heading } of pages) {
    test(`${path} opens with its title`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
      await expect(page).toHaveTitle(/Chrono Drive/)
    })
  }

  test('the main menu reaches every page', async ({ page, isMobile }) => {
    await page.goto('/')
    for (const { link, heading } of [...pages.slice(1), pages[0]]) {
      if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click()
      await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: link, exact: true })
        .click()
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()
    }
  })

  test('an unknown address shows the 404 page with a way home', async ({ page }) => {
    await page.goto('/warp-zone')
    await expect(page.getByRole('heading', { level: 1, name: 'Lost in spacetime' })).toBeVisible()
    await page.getByRole('link', { name: 'Back to the present' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Jump into the future' })).toBeVisible()
  })

  test('the home page buttons open the tools', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Start the calculator' }).click()
    await expect(page).toHaveURL(/\/calculator$/)
    await page.goBack()
    await page
      .getByRole('link', { name: /^Trip planner/ })
      .last()
      .click()
    await expect(page).toHaveURL(/\/trip-planner$/)
  })
})
