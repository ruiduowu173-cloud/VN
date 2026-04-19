import { test, expect } from '@playwright/test'
import { loginViaUI } from './helpers'

test.describe('行程与地点', () => {
  test.beforeEach(async ({ page }) => {
    await loginViaUI(page)
    await page.goto('/trips')
    await page.waitForLoadState('networkidle')
    // Wait for trip data to load
    await expect(page.locator('text=胡志明市').first()).toBeVisible({ timeout: 10000 })
  })

  test('显示行程标题（含胡志明市）', async ({ page }) => {
    await expect(page.locator('text=胡志明市').first()).toBeVisible()
  })

  test('行程卡片显示天数', async ({ page }) => {
    // The trip detail section shows "6 天" in the subtitle
    await expect(page.locator('text=6 天').first()).toBeVisible({ timeout: 8000 })
  })

  test('第 1 天默认展开并显示地点', async ({ page }) => {
    // Day 1 is expanded by default (dayIndex 0)
    await expect(page.locator('text=新山一国际机场').first()).toBeVisible({ timeout: 8000 })
  })

  test('点击第 2 天可展开地点列表', async ({ page }) => {
    await page.locator('button:has-text("第 2 天")').click()
    await expect(page.locator('text=滨城市场').first()).toBeVisible({ timeout: 5000 })
  })

  test('再次点击第 1 天可折叠', async ({ page }) => {
    // Click again to collapse (already open)
    await page.locator('button:has-text("第 1 天")').click()
    await expect(page.locator('text=新山一国际机场').first()).not.toBeVisible({ timeout: 3000 })
  })

  test('地点显示分类标签', async ({ page }) => {
    // 机场 tag should be visible for day 1
    await expect(page.locator('text=机场').first()).toBeVisible({ timeout: 8000 })
  })

  test('地点有外部地图链接', async ({ page }) => {
    await expect(
      page.locator('a[href*="maps.app.goo.gl"]').first()
    ).toBeVisible({ timeout: 8000 })
  })

  test('所有 6 天均有对应卡片', async ({ page }) => {
    for (let i = 1; i <= 6; i++) {
      await expect(page.locator(`text=第 ${i} 天`).first()).toBeVisible({ timeout: 8000 })
    }
  })
})
