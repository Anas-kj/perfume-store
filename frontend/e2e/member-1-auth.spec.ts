import { expect, test } from '@playwright/test'
import { ADMIN, collectErrors, fillRegistration, login, registerCustomer } from './helpers.ts'

test('registration validates in the browser, then on the server', async ({ page }) => {
  await page.goto('/login?mode=register')
  await page.getByRole('button', { name: 'Create account', exact: true }).click()
  await expect(page.getByText('Email address is required')).toBeVisible()
  await expect(page.getByText('Full name must be 2–120 characters')).toBeVisible()

  await fillRegistration(page, { fullName: 'Copy Cat', email: 'layla@example.com', password: 'Passw0rd!' })
  await expect(page.getByText('That email is already registered.')).toBeVisible()
  await expect(page.getByLabel('Email address')).toHaveAttribute('aria-invalid', 'true')
})

test('a wrong password is refused', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email address').fill(ADMIN.email)
  await page.getByLabel('Password', { exact: true }).fill('not-the-password')
  await page.getByRole('button', { name: 'Log in', exact: true }).click()
  await expect(page.getByText('Email or password is incorrect.')).toBeVisible()
})

test('visitors log in first and return to the page they wanted', async ({ page }) => {
  await page.goto('/account/orders')
  await expect(page).toHaveURL('/login')
  await page.getByLabel('Email address').fill('omar@example.com')
  await page.getByLabel('Password', { exact: true }).fill('Customer123!')
  await page.getByRole('button', { name: 'Log in', exact: true }).click()
  await expect(page).toHaveURL('/account/orders')
})

test('customers get the 403 page in the admin area and can log out', async ({ page }) => {
  await registerCustomer(page)
  await page.goto('/admin/users')
  await expect(page.getByText('This page is for administrators')).toBeVisible()

  await page.goto('/account')
  await page.getByRole('button', { name: 'Log out' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Login / Register' })).toBeVisible()
})

test('an admin promotes and deletes a user', async ({ page, browser }) => {
  const visitor = await browser.newPage()
  const { fullName } = await registerCustomer(visitor, 'Promoted Person')
  await visitor.close()

  await login(page, ADMIN)
  await expect(page).toHaveURL('/admin')
  await page.getByRole('link', { name: 'Users' }).click()

  const role = page.getByLabel(`Role of ${fullName}`)
  await role.selectOption('Admin')
  await expect(page.getByText(`${fullName} is now an admin`)).toBeVisible()
  await expect(role).toHaveValue('Admin')

  await page.getByRole('button', { name: `Delete ${fullName}` }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
  await expect(role).toHaveCount(0)
})

test('every page opens without errors', async ({ page }) => {
  const errors = collectErrors(page)
  await login(page, ADMIN)

  const pages: [string, string][] = [
    ['/perfumes', 'All perfumes'],
    ['/perfumes/aventus', 'Aventus'],
    ['/cart', 'Your cart'],
    ['/checkout', 'Checkout'],
    ['/account', 'Welcome back, Store'],
    ['/account/orders', 'Order history'],
    ['/account/wishlist', 'Your wishlist'],
    ['/admin', 'Dashboard'],
    ['/admin/orders', 'Orders'],
    ['/admin/orders/1', 'Order details'],
    ['/admin/perfumes', 'Perfumes'],
    ['/admin/brands', 'Brands'],
    ['/admin/categories', 'Categories'],
    ['/admin/users', 'Users'],
    ['/nowhere', 'We could not find that page'],
  ]
  for (const [path, title] of pages) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await page.waitForLoadState('networkidle')
  }
  expect(errors).toEqual([])
})
