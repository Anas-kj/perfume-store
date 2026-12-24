import { expect, test } from '@playwright/test'
import { ADMIN, collectErrors, login, registerCustomer } from './helpers.ts'

test('the home page shows live brands, best sellers and reviews', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('/')
  await expect(page.locator('#brands').getByRole('link', { name: 'Amouage' })).toBeVisible()
  await expect(page.locator('#bestsellers article')).toHaveCount(4)
  await expect(page.getByText('Reviews from our customers')).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(errors).toEqual([])
})

test('filters live in the address bar and survive a reload', async ({ page }) => {
  await page.goto('/perfumes')
  await expect(page.getByRole('status')).toHaveText(/^\d+ perfumes$/)

  await page.getByLabel('Collection').selectOption('incense')
  await page.getByLabel('Max price (RM)').fill('1460')
  await page.getByLabel('Sort by').selectOption('price_asc')
  await expect(page).toHaveURL(/category=incense/)
  await expect(page).toHaveURL(/max=1460/)
  await expect(page).toHaveURL(/sort=price_asc/)
  await expect(page.getByRole('status')).toHaveText('3 perfumes')

  await page.reload()
  await expect(page.getByRole('status')).toHaveText('3 perfumes')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page).toHaveURL('/perfumes')
})

test('a customer reviews a perfume once and can delete the review', async ({ page }) => {
  await registerCustomer(page, 'Reviewer Test')
  await page.goto('/perfumes/meander')
  await page.getByRole('button', { name: 'Post review' }).click()
  await expect(page.getByText('Choose a rating from 1 to 5 stars')).toBeVisible()

  await page.getByRole('radio', { name: '4 stars' }).check({ force: true })
  await page.getByLabel('Comment (optional)').fill('Dry, earthy and calm.')
  await page.getByRole('button', { name: 'Post review' }).click()
  await expect(page.getByText('Dry, earthy and calm.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Post review' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Delete review' }).click()
  await expect(page.getByText('Nobody has reviewed Meander yet.')).toBeVisible()
})

test('an admin creates, edits and removes a perfume', async ({ page }) => {
  await login(page, ADMIN)
  await page.goto('/admin/perfumes')
  await page.getByRole('button', { name: 'Add perfume' }).click()
  const form = page.getByRole('dialog')
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(form.getByText('Enter at least 2 characters')).toBeVisible()
  await expect(form.getByText('Choose a brand', { exact: true }).last()).toBeVisible()

  await form.getByLabel('Name').fill('Playwright Oud')
  await form.getByLabel('Brand').selectOption({ label: 'Amouage' })
  await form.getByLabel('Collection').selectOption({ label: 'Woody' })
  await form.getByLabel('Price (RM)').fill('320')
  await form.getByLabel('Stock').fill('12')
  await form.getByLabel('Size (ml)').fill('50')
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(form).toHaveCount(0)

  await page.getByLabel('Search perfumes').fill('Playwright')
  await page.getByRole('button', { name: 'Edit Playwright Oud' }).click()
  await form.getByLabel('Price (RM)').fill('350')
  await form.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('cell', { name: 'RM 350' })).toBeVisible()

  await page.getByRole('button', { name: 'Remove Playwright Oud' }).click()
  await form.getByRole('button', { name: 'Remove' }).click()
  await expect(page.getByRole('cell', { name: 'Hidden' })).toBeVisible()
  await page.goto('/perfumes?q=Playwright')
  await expect(page.getByText('No perfumes match')).toBeVisible()
})

test('a brand with perfumes cannot be deleted', async ({ page }) => {
  await login(page, ADMIN)
  await page.goto('/admin/brands')
  await page.getByRole('button', { name: 'Delete Creed' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByRole('alert')).toContainText("'Creed' still has")
})
