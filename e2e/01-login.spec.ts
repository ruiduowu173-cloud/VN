import { test, expect } from '@playwright/test'
import { loginViaUI } from './helpers'

test.describe('登录 / 登出', () => {
  test('未登录时首页显示"请先在设置中登录"', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('text=请先在设置中登录').first()).toBeVisible()
  })

  test('错误密码显示错误提示', async ({ page }) => {
    await page.goto('/settings')
    await page.locator('#login-username').fill('admin')
    await page.locator('#login-password').fill('wrongpassword')
    await page.locator('button[type="submit"]').click()
    await expect(
      page.locator('text=Invalid credentials').or(page.locator('text=请检查用户名')).first()
    ).toBeVisible({ timeout: 8000 })
  })

  test('正确账号可登录并看到已登录状态', async ({ page }) => {
    await loginViaUI(page)
    await expect(page.locator('text=已登录').first()).toBeVisible()
    await expect(page.locator('text=admin').first()).toBeVisible()
  })

  test('登录后首页不再显示登录提示', async ({ page }) => {
    await loginViaUI(page)
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('text=请先在设置中登录').first()).not.toBeVisible()
  })

  test('退出登录后恢复未登录状态', async ({ page }) => {
    await loginViaUI(page)
    await page.locator('button:has-text("退出登录")').click()
    await expect(
      page.locator('text=已退出').or(page.locator('text=未登录')).first()
    ).toBeVisible({ timeout: 5000 })
  })
})
