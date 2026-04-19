import { test, expect } from '@playwright/test'
import { loginViaUI, goTab } from './helpers'

test.describe('底部导航栏', () => {
  test.beforeEach(async ({ page }) => {
    await loginViaUI(page)
  })

  const tabs = [
    { href: '/',          heading: /首页|越南出行|胡志明/ },
    { href: '/phrases',   heading: /常用短语|短语/ },
    { href: '/money',     heading: /记账|汇率/ },
    { href: '/trips',     heading: /行程/ },
    { href: '/checklist', heading: /清单|备忘/ },
    { href: '/settings',  heading: /设置/ },
  ]

  for (const { href, heading } of tabs) {
    test(`点击 Tab 跳转到 ${href} 并显示标题`, async ({ page }) => {
      await goTab(page, href)
      await expect(page.locator('h1').first()).toHaveText(heading)
    })
  }

  test('Tab 栏始终固定在底部（不随滚动消失）', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.querySelector('main')?.scrollBy(0, 600))
    const nav = page.locator('nav[aria-label="主导航"]')
    await expect(nav).toBeVisible()
  })

  test('首页快速入口卡片：四个模块均有正确的 href 链接', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page.locator('text=快速入口').first()).toBeVisible({ timeout: 8000 })

    // Verify each grid card link exists with correct href
    const expected = ['/phrases', '/money', '/trips', '/checklist']
    for (const href of expected) {
      await expect(page.locator(`a[href="${href}"]`).first()).toBeVisible()
    }
  })
})
