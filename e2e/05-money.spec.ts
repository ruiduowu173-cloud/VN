import { test, expect } from '@playwright/test'
import { loginViaUI } from './helpers'

test.describe('汇率与记账', () => {
  test.beforeEach(async ({ page }) => {
    await loginViaUI(page)
    await page.goto('/money')
    await page.waitForLoadState('networkidle')
  })

  test('显示汇率卡片（含参考汇率标题）', async ({ page }) => {
    await expect(page.locator('text=参考汇率').first()).toBeVisible()
  })

  test('汇率卡片显示 CNY', async ({ page }) => {
    await expect(page.locator('text=CNY').first()).toBeVisible()
  })

  test('汇率值大于零', async ({ page }) => {
    const rateSection = page.locator('text=参考汇率').first().locator('..')
    const text = await rateSection.textContent()
    expect(text).toMatch(/\d{3,}/)
  })

  test('快速换算：输入 CNY 显示 VND 结果', async ({ page }) => {
    // Fill the first number input (CNY)
    const inputs = page.locator('input[type="number"]')
    await inputs.first().fill('100')
    // VND result area should show a large number
    await page.waitForTimeout(300)
    const vndSection = page.locator('text=越南盾 VND').first().locator('..')
    const numText = await vndSection.textContent()
    const num = parseInt((numText ?? '').replace(/[^\d]/g, ''))
    expect(num).toBeGreaterThan(100000)
  })

  test('显示消费合计', async ({ page }) => {
    await expect(page.locator('text=本次旅行总计').first()).toBeVisible()
  })

  test('显示历史消费分类标签（餐饮/交通等）', async ({ page }) => {
    // Seed data has expenses with category badges
    await expect(
      page.locator('text=餐饮').or(page.locator('text=交通')).first()
    ).toBeVisible({ timeout: 8000 })
  })

  test('点击「记一笔」展开记账表单', async ({ page }) => {
    await page.locator('button:has-text("记一笔")').click()
    await expect(page.locator('text=金额 (VND)').first()).toBeVisible()
  })

  test('新增一笔支出并出现在列表', async ({ page }) => {
    await page.locator('button:has-text("记一笔")').click()
    await expect(page.locator('text=金额 (VND)').first()).toBeVisible()
    // The expense amount input follows the "金额 (VND)" label
    const amtInput = page.locator('text=金额 (VND)').first().locator('..').locator('input')
    await amtInput.fill('88000')
    // Select note
    await page.locator('input[placeholder="可选备注"]').fill('自动测试支出')
    // Confirm
    await page.locator('button:has-text("确认")').click()
    await expect(page.locator('text=自动测试支出').first()).toBeVisible({ timeout: 8000 })
  })

  test('可手动更新汇率', async ({ page }) => {
    await page.locator('input[placeholder="例如 3420"]').fill('3600')
    await page.locator('button:has-text("更新")').click()
    await expect(
      page.locator('text=3,600').or(page.locator('text=3600')).first()
    ).toBeVisible({ timeout: 8000 })
  })
})
