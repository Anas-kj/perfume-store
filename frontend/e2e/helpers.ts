import { randomUUID } from 'node:crypto'
import { expect, type Page } from '@playwright/test'

export const ADMIN = { email: 'admin@perfumestore.local', password: 'Admin123!' }
export const LAYLA = { email: 'layla@example.com', password: 'Customer123!' }

export async function login(page: Page, { email, password }: { email: string; password: string }) {
  await page.goto('/login')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Log in', exact: true }).click()
  await expect(page).not.toHaveURL(/login/)
}

export async function registerCustomer(page: Page, fullName = 'Nadia Test') {
  const account = { fullName, email: `${randomUUID()}@example.com`, password: 'Passw0rd!' }
  await fillRegistration(page, account)
  await expect(page).toHaveURL('/')
  return account
}

export async function fillRegistration(
  page: Page,
  { fullName, email, password }: { fullName: string; email: string; password: string },
) {
  await page.goto('/login?mode=register')
  await page.getByLabel('Full name').fill(fullName)
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByLabel('Confirm password').fill(password)
  await page.getByRole('button', { name: 'Create account', exact: true }).click()
}

export function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  return errors
}
