import { test, expect } from '@playwright/test'
import { loginViaUI } from './helpers'

test.describe('首页仪表盘', () => {
  test.beforeEach(async ({ page }) => {
    await loginViaUI(page)
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test('显示汇率卡片', async ({ page }) => {
    await expect(page.locator('text=今日汇率')).toBeVisible()
    // rate should contain CNY/VND numbers
    await expect(page.locator('text=CNY').first()).toBeVisible()
  })

  test('汇率数值格式正确（含 VND）', async ({ page }) => {
    const rateEl = page.locator('text=VND').first()
    await expect(rateEl).toBeVisible()
  })

  test('显示行程卡片', async ({ page }) => {
    await expect(page.locator('text=行程计划').first()).toBeVisible()
    await expect(page.locator('text=胡志明市').first()).toBeVisible()
  })

  test('显示消费合计', async ({ page }) => {
    await expect(page.locator('text=本次旅行消费合计')).toBeVisible()
    // Should have some VND amount
    const totalText = await page.locator('text=本次旅行消费合计').locator('..').textContent()
    expect(totalText).toMatch(/\d/)
  })

  test('快速入口四个卡片全部渲染', async ({ page }) => {
    const cards = ['常用短语', '汇率记账', '行程地点', '备忘清单']
    for (const label of cards) {
      await expect(page.locator(`text=${label}`).first()).toBeVisible()
    }
  })
})
