import { test, expect } from '@playwright/test'
import { loginViaUI } from './helpers'

test.describe('设置页', () => {
  test('设置页标题正确', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.locator('h1').first()).toHaveText(/设置/)
  })

  test('外观选项（浅色/深色/跟随系统）可点击', async ({ page }) => {
    await page.goto('/settings')
    const darkBtn = page.locator('button:has-text("深色")')
    await expect(darkBtn).toBeVisible()
    await darkBtn.click()
    // html element should gain dark class
    await expect(page.locator('html')).toHaveClass(/dark/, { timeout: 3000 })
  })

  test('切换深色后再切回浅色', async ({ page }) => {
    await page.goto('/settings')
    await page.locator('button:has-text("深色")').click()
    await page.locator('button:has-text("浅色")').click()
    await expect(page.locator('html')).not.toHaveClass(/dark/, { timeout: 3000 })
  })

  test('API 地址显示正确', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.locator('text=http://localhost:3000')).toBeVisible()
  })

  test('已登录状态：显示用户名和退出按钮', async ({ page }) => {
    await loginViaUI(page)
    await expect(page.locator('text=admin')).toBeVisible()
    await expect(page.locator('button:has-text("退出登录")')).toBeVisible()
  })

  test('未登录状态：显示登录表单', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.locator('text=登录账户')).toBeVisible()
    await expect(page.locator('#login-username')).toBeVisible()
    await expect(page.locator('#login-password')).toBeVisible()
  })

  test('footer 显示 DESIGN.md 说明', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.locator('text=DESIGN.md')).toBeVisible()
  })
})
