import { type Page, expect } from '@playwright/test'

export const BASE = 'http://localhost:5174'
export const API  = 'http://localhost:3000'

export const CREDS = { username: 'admin', password: 'vietnam2024' }

/** Log in via Settings page and wait for auth token to be stored */
export async function loginViaUI(page: Page) {
  await page.goto('/settings')
  await page.waitForLoadState('networkidle')

  // Fill credentials (handles autofill race via fill → dispatchEvent)
  const uInput = page.locator('#login-username')
  const pInput = page.locator('#login-password')
  await uInput.fill(CREDS.username)
  await pInput.fill(CREDS.password)

  // Submit form
  await page.locator('button[type="submit"]').click()

  // Wait for logged-in state indicator
  await expect(page.locator('text=已登录')).toBeVisible({ timeout: 10_000 })
}

/** Navigate to a tab and wait for the view to load */
export async function goTab(page: Page, href: string) {
  await page.click(`nav a[href="${href}"]`)
  await page.waitForLoadState('networkidle')
}

/** Wait for API response matching the path pattern */
export async function waitForApi(page: Page, urlPattern: string | RegExp) {
  return page.waitForResponse(
    (r) => {
      const url = r.url()
      if (typeof urlPattern === 'string') return url.includes(urlPattern)
      return urlPattern.test(url)
    },
    { timeout: 10_000 },
  )
}
