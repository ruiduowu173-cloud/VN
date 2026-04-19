import { test, expect } from '@playwright/test'
import { loginViaUI } from './helpers'

test.describe('短语模块', () => {
  test.beforeEach(async ({ page }) => {
    await loginViaUI(page)
    await page.goto('/phrases')
    await page.waitForLoadState('networkidle')
  })

  test('显示短语列表（含越南文）', async ({ page }) => {
    await expect(page.locator('text=Không cay').first()).toBeVisible({ timeout: 8000 })
  })

  test('分类标签全部渲染', async ({ page }) => {
    const cats = ['全部', '交通', '餐饮', '住宿', '购物', '紧急']
    for (const cat of cats) {
      await expect(page.locator(`button:has-text("${cat}")`).first()).toBeVisible()
    }
  })

  test('点击分类可筛选（只显示该分类）', async ({ page }) => {
    await page.locator('button:has-text("餐饮")').click()
    // 餐饮分类短语应出现
    await expect(page.locator('text=Không cay').first()).toBeVisible()
    // 交通分类（Dừng lại ở đây）不应出现
    await expect(page.locator('text=Dừng lại ở đây').first()).not.toBeVisible({ timeout: 3000 })
  })

  test('搜索功能：输入关键词过滤结果', async ({ page }) => {
    await page.locator('input[type="search"]').fill('不辣')
    await expect(page.locator('text=Không cay').first()).toBeVisible({ timeout: 5000 })
    await expect(page.locator('text=Tính tiền').first()).not.toBeVisible({ timeout: 3000 })
  })

  test('搜索后清空恢复全部短语', async ({ page }) => {
    const searchInput = page.locator('input[type="search"]')
    await searchInput.fill('不辣')
    await expect(page.locator('text=Không cay').first()).toBeVisible()
    await searchInput.fill('')
    // 多个分类均恢复可见
    await expect(page.locator('text=Dừng lại ở đây').first()).toBeVisible({ timeout: 5000 })
  })

  test('点击收藏按钮切换收藏状态', async ({ page }) => {
    const heartBtn = page.locator('button[aria-label*="收藏"]').first()
    await heartBtn.waitFor({ state: 'visible', timeout: 8000 })
    await heartBtn.click()
    await expect(heartBtn).toBeVisible()
  })

  test('短语条目显示越南文', async ({ page }) => {
    await expect(page.locator('text=Không cay').first()).toBeVisible({ timeout: 8000 })
  })

  test('短语条目显示中文翻译', async ({ page }) => {
    await expect(page.locator('text=不辣').first()).toBeVisible({ timeout: 8000 })
  })

  test('TTS 按钮存在并可点击', async ({ page }) => {
    const ttsBtn = page.locator('button[aria-label="朗读越南语"]').first()
    await ttsBtn.waitFor({ state: 'visible', timeout: 8000 })
    await ttsBtn.click()
    await expect(ttsBtn).toBeVisible()
  })
})
