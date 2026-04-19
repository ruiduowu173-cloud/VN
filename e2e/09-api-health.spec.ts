import { test, expect } from '@playwright/test'

test.describe('后端 API 健康检查', () => {
  test('GET /health 返回 ok:true', async ({ request }) => {
    const res = await request.get('http://localhost:3000/health')
    expect(res.ok()).toBe(true)
    const body = await res.json()
    expect(body.ok).toBe(true)
  })

  test('GET /ready 返回 ok:true + db:true', async ({ request }) => {
    const res = await request.get('http://localhost:3000/ready')
    expect(res.ok()).toBe(true)
    const body = await res.json()
    expect(body.ok).toBe(true)
    expect(body.db).toBe(true)
  })

  test('未认证请求 /api/phrases 返回 401', async ({ request }) => {
    const res = await request.get('http://localhost:3000/api/phrases')
    expect(res.status()).toBe(401)
  })

  test('POST /auth/login 正确凭据返回 token', async ({ request }) => {
    const res = await request.post('http://localhost:3000/auth/login', {
      data: { username: 'admin', password: 'vietnam2024' },
    })
    expect(res.ok()).toBe(true)
    const body = await res.json()
    expect(typeof body.token).toBe('string')
    expect(body.token.length).toBeGreaterThan(20)
  })

  test('POST /auth/login 错误密码返回 401', async ({ request }) => {
    const res = await request.post('http://localhost:3000/auth/login', {
      data: { username: 'admin', password: 'badpassword' },
    })
    expect(res.status()).toBe(401)
  })

  test('携带 token 请求 /api/phrases 返回短语列表', async ({ request }) => {
    // Login first
    const loginRes = await request.post('http://localhost:3000/auth/login', {
      data: { username: 'admin', password: 'vietnam2024' },
    })
    const { token } = await loginRes.json()

    const res = await request.get('http://localhost:3000/api/phrases', {
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.ok()).toBe(true)
    const body = await res.json()
    expect(Array.isArray(body.phrases)).toBe(true)
    expect(body.phrases.length).toBeGreaterThanOrEqual(18)
  })

  test('/api/expenses 返回消费列表和合计', async ({ request }) => {
    const loginRes = await request.post('http://localhost:3000/auth/login', {
      data: { username: 'admin', password: 'vietnam2024' },
    })
    const { token } = await loginRes.json()

    const res = await request.get('http://localhost:3000/api/expenses', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const body = await res.json()
    expect(Array.isArray(body.expenses)).toBe(true)
    expect(body.total).toBeGreaterThan(0)
  })

  test('/api/fx/latest 返回汇率快照', async ({ request }) => {
    const loginRes = await request.post('http://localhost:3000/auth/login', {
      data: { username: 'admin', password: 'vietnam2024' },
    })
    const { token } = await loginRes.json()

    const res = await request.get('http://localhost:3000/api/fx/latest?from=CNY&to=VND', {
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.ok()).toBe(true)
    const body = await res.json()
    expect(Number(body.snapshot.rate)).toBeGreaterThan(0)
  })

  test('/api/trips 返回行程列表', async ({ request }) => {
    const loginRes = await request.post('http://localhost:3000/auth/login', {
      data: { username: 'admin', password: 'vietnam2024' },
    })
    const { token } = await loginRes.json()

    const res = await request.get('http://localhost:3000/api/trips', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const body = await res.json()
    expect(body.trips.length).toBeGreaterThanOrEqual(1)
    expect(body.trips[0].title).toContain('胡志明')
  })

  test('/api/checklist 返回清单模板', async ({ request }) => {
    const loginRes = await request.post('http://localhost:3000/auth/login', {
      data: { username: 'admin', password: 'vietnam2024' },
    })
    const { token } = await loginRes.json()

    const res = await request.get('http://localhost:3000/api/checklist', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const body = await res.json()
    expect(body.templates.length).toBeGreaterThanOrEqual(2)
    const names = body.templates.map((t: { name: string }) => t.name)
    expect(names.some((n: string) => n.includes('出发'))).toBe(true)
  })
})
