import { expect, test } from '@playwright/test'
import { ADMIN, LAYLA, login, registerCustomer } from './helpers.ts'

test('from wishlist to delivered order', async ({ page, browser }) => {
  await registerCustomer(page, 'Shopper Test')

  await page.goto('/perfumes/gypsy-water')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('button', { name: 'Saved' })).toBeVisible()

  await page.goto('/account/wishlist')
  await page.getByRole('button', { name: 'Move Gypsy Water to cart' }).click()
  await expect(page.getByText('Nothing saved yet')).toBeVisible()

  await page.getByRole('button', { name: 'Cart, 1 item' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'View cart' }).click()
  await expect(page.getByText('Add RM 105 more for free delivery')).toBeVisible()
  await page.getByRole('button', { name: 'Increase quantity of Gypsy Water' }).click()
  await expect(page.getByText('Your order qualifies for free delivery')).toBeVisible()
  await page.getByRole('link', { name: 'Checkout' }).click()

  await page.getByLabel('Shipping address').fill('abc')
  await page.getByRole('button', { name: 'Place order' }).click()
  await expect(page.getByText('Enter your full address (at least 10 characters)')).toBeVisible()
  await page.getByLabel('Shipping address').fill('12 Test Street, 50450 Kuala Lumpur')
  await page.getByRole('button', { name: 'Place order' }).click()

  await expect(page.getByRole('heading', { name: 'Thank you for your order' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cart, 0 items' })).toBeVisible()
  const orderNumber = await page.getByText(/^PS-\d{8}-\d{4}$/).innerText()

  const admin = await browser.newPage()
  await login(admin, ADMIN)
  await admin.goto('/admin/orders')
  for (const status of ['Paid', 'Shipped', 'Delivered']) {
    await admin.getByLabel(`Change status of ${orderNumber}`).selectOption(status)
    await expect(admin.getByText(`${orderNumber} is now ${status.toLowerCase()}`)).toBeVisible()
  }
  await expect(admin.getByRole('row', { name: orderNumber })).toContainText('Final')
  await admin.close()

  await page.reload()
  await expect(page.getByText('Delivered').first()).toBeVisible()
})

test('the quantity stops at the stock on hand', async ({ page }) => {
  await registerCustomer(page)
  await page.goto('/perfumes/jubilation-25')
  const more = page.getByRole('button', { name: 'Increase quantity of Jubilation 25' })
  for (let i = 0; i < 3; i++) await more.click()
  await expect(more).toBeDisabled()

  const add = page.getByRole('button', { name: 'Add to cart' })
  await add.click()
  await expect(page.getByText('Jubilation 25 added to your cart')).toBeVisible()
  await add.click()
  await expect(page.getByText('Only 4 of Jubilation 25 left in stock.')).toBeVisible()
})

test('the admin dashboard draws its charts and low-stock table', async ({ page }) => {
  await login(page, ADMIN)
  for (const title of ['Revenue by month', 'Orders by status', 'Top five sellers', 'Low stock']) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible()
  }
  await expect(page.locator('.recharts-bar-rectangle').first()).toBeVisible()
  await expect(page.locator('.recharts-pie-sector').first()).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Jubilation 25' })).toBeVisible()
})

test('the customer dashboard shows spending and recent orders', async ({ page }) => {
  await login(page, LAYLA)
  await page.goto('/account')
  await expect(page.locator('.recharts-line-curve')).toBeVisible()
  await expect(page.getByRole('link', { name: /PS-\d{8}-\d{4}/ })).toHaveCount(5)
})
