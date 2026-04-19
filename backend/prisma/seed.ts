import 'dotenv/config'
import { PrismaClient, type Prisma } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding vietnam_travel ...')

  /* ── User ─────────────────────────────────────────────────── */
  const passwordHash = await bcrypt.hash('vietnam2024', 10)
  const user = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', passwordHash },
  })
  console.log(`  ✔ User: admin / vietnam2024  (id: ${user.id})`)

  /* ── FX Snapshot ──────────────────────────────────────────── */
  await prisma.fxSnapshot.create({
    data: { userId: user.id, fromCode: 'CNY', toCode: 'VND', rate: 3420, source: 'manual' },
  })
  console.log('  ✔ FX: 1 CNY = 3420 VND')

  /* ── Phrases ──────────────────────────────────────────────── */
  const phrases: Prisma.PhraseCreateManyInput[] = [
    // 交通
    { userId: user.id, category: '交通', vi: 'Cho tôi đến... bao nhiêu tiền?', zh: '去...多少钱?', pinyin: 'Cho tôi đến...' },
    { userId: user.id, category: '交通', vi: 'Dừng lại ở đây', zh: '在这里停车', pinyin: 'Dừng lại ở đây', isFavorite: true },
    { userId: user.id, category: '交通', vi: 'Bật đồng hồ đi', zh: '打开计价器', pinyin: 'Bật đồng hồ đi' },
    { userId: user.id, category: '交通', vi: 'Tôi muốn đi sân bay', zh: '我要去机场', pinyin: 'Tôi muốn đi sân bay', isFavorite: true },
    // 餐饮
    { userId: user.id, category: '餐饮', vi: 'Cho tôi xem thực đơn', zh: '请给我菜单', pinyin: 'Cho tôi xem thực đơn' },
    { userId: user.id, category: '餐饮', vi: 'Không cay', zh: '不辣', pinyin: 'Không cay', isFavorite: true },
    { userId: user.id, category: '餐饮', vi: 'Cho thêm đá', zh: '多加冰', pinyin: 'Cho thêm đá' },
    { userId: user.id, category: '餐饮', vi: 'Tính tiền', zh: '买单', pinyin: 'Tính tiền', isFavorite: true },
    { userId: user.id, category: '餐饮', vi: 'Rất ngon!', zh: '很好吃！', pinyin: 'Rất ngon' },
    // 住宿
    { userId: user.id, category: '住宿', vi: 'Tôi đã đặt phòng', zh: '我有预订', pinyin: 'Tôi đã đặt phòng' },
    { userId: user.id, category: '住宿', vi: 'Máy lạnh không hoạt động', zh: '空调坏了', pinyin: 'Máy lạnh không hoạt động' },
    { userId: user.id, category: '住宿', vi: 'Phòng này có WiFi không?', zh: '这个房间有WiFi吗?', pinyin: 'Phòng này có WiFi không?' },
    // 购物
    { userId: user.id, category: '购物', vi: 'Giảm giá đi', zh: '便宜点', pinyin: 'Giảm giá đi', isFavorite: true },
    { userId: user.id, category: '购物', vi: 'Đắt quá', zh: '太贵了', pinyin: 'Đắt quá' },
    { userId: user.id, category: '购物', vi: 'Tôi muốn mua cái này', zh: '我要买这个', pinyin: 'Tôi muốn mua cái này' },
    // 紧急
    { userId: user.id, category: '紧急', vi: 'Cứu tôi với!', zh: '救命！', pinyin: 'Cứu tôi với', isFavorite: true },
    { userId: user.id, category: '紧急', vi: 'Gọi xe cấp cứu', zh: '叫救护车', pinyin: 'Gọi xe cấp cứu' },
    { userId: user.id, category: '紧急', vi: 'Tôi bị mất hộ chiếu', zh: '我的护照丢了', pinyin: 'Tôi bị mất hộ chiếu' },
  ]
  await prisma.phrase.createMany({ data: phrases })
  console.log(`  ✔ Phrases: ${phrases.length} 条`)

  /* ── Trip ─────────────────────────────────────────────────── */
  const tripStart = new Date('2025-06-15')
  const trip = await prisma.trip.create({
    data: {
      userId: user.id,
      title: '越南·胡志明市之旅',
      startDate: tripStart,
      endDate: new Date('2025-06-20'),
    },
  })
  const days = [
    {
      dayIndex: 0, date: new Date('2025-06-15'),
      places: [
        { name: '新山一国际机场', address: 'Sân bay Quốc tế Tân Sơn Nhất', mapUrl: 'https://maps.app.goo.gl/TanSonNhat', tags: ['机场'] },
        { name: '裴文街酒吧区', address: 'Bùi Viện, Phường Phạm Ngũ Lão', mapUrl: 'https://maps.app.goo.gl/BuiVien', tags: ['夜生活', '美食'] },
      ],
    },
    {
      dayIndex: 1, date: new Date('2025-06-16'),
      places: [
        { name: '滨城市场', address: 'Chợ Bến Thành, Phường Bến Thành', mapUrl: 'https://maps.app.goo.gl/BenThanh', tags: ['购物', '景点'] },
        { name: '战争遗址博物馆', address: '28 Võ Văn Tần, Quận 3', mapUrl: 'https://maps.app.goo.gl/WarMuseum', tags: ['历史', '景点'] },
        { name: '统一宫', address: 'Dinh Thống Nhất, 135 Nam Kỳ Khởi Nghĩa', mapUrl: 'https://maps.app.goo.gl/UnificationPalace', tags: ['历史', '景点'] },
      ],
    },
    {
      dayIndex: 2, date: new Date('2025-06-17'),
      places: [
        { name: '古芝隧道', address: 'Đường Tỉnh 15, Phủ Mỹ Hưng, Củ Chi', mapUrl: 'https://maps.app.goo.gl/CuChi', tags: ['历史', '一日游'] },
      ],
    },
    {
      dayIndex: 3, date: new Date('2025-06-18'),
      places: [
        { name: '湄公河三角洲', address: 'Mekong Delta Tour', mapUrl: 'https://maps.app.goo.gl/Mekong', tags: ['自然', '一日游'] },
      ],
    },
    {
      dayIndex: 4, date: new Date('2025-06-19'),
      places: [
        { name: '圣母大教堂', address: 'Nhà thờ Đức Bà Sài Gòn', mapUrl: 'https://maps.app.goo.gl/NotreDame', tags: ['景点'] },
        { name: '中央邮政局', address: '2 Công xã Paris, Bến Nghé', mapUrl: 'https://maps.app.goo.gl/CentralPostOffice', tags: ['景点'] },
        { name: '滨城夜市', address: 'Chợ Đêm Bến Thành', mapUrl: 'https://maps.app.goo.gl/NightMarket', tags: ['购物', '美食'] },
      ],
    },
    {
      dayIndex: 5, date: new Date('2025-06-20'),
      places: [
        { name: '新山一国际机场（出发）', address: 'Sân bay Tân Sơn Nhất', mapUrl: 'https://maps.app.goo.gl/TanSonNhat', tags: ['机场'] },
      ],
    },
  ]

  for (const d of days) {
    const day = await prisma.tripDay.create({
      data: { tripId: trip.id, dayIndex: d.dayIndex, date: d.date },
    })
    for (let i = 0; i < d.places.length; i++) {
      await prisma.place.create({
        data: { tripDayId: day.id, ...d.places[i], sortOrder: i, tags: d.places[i].tags },
      })
    }
  }
  console.log(`  ✔ Trip: "${trip.title}" (${days.length} 天)`)

  /* ── Expenses ─────────────────────────────────────────────── */
  const expenses: Prisma.ExpenseCreateManyInput[] = [
    { userId: user.id, amountVnd: 50000, category: '餐饮', note: '河粉早餐', spentAt: new Date('2025-06-15T07:30:00') },
    { userId: user.id, amountVnd: 120000, category: '交通', note: 'Grab 打车', spentAt: new Date('2025-06-15T14:00:00') },
    { userId: user.id, amountVnd: 150000, category: '通讯', note: '越南 SIM 卡', spentAt: new Date('2025-06-15T15:30:00') },
    { userId: user.id, amountVnd: 45000, category: '餐饮', note: '越式咖啡 Cà phê sữa đá', spentAt: new Date('2025-06-16T09:00:00') },
    { userId: user.id, amountVnd: 350000, category: '购物', note: '滨城市场纪念品', spentAt: new Date('2025-06-16T11:00:00') },
    { userId: user.id, amountVnd: 15000, category: '门票', note: '战争遗址博物馆门票', spentAt: new Date('2025-06-16T14:00:00') },
    { userId: user.id, amountVnd: 450000, category: '餐饮', note: '海鲜晚餐', spentAt: new Date('2025-06-16T19:00:00') },
    { userId: user.id, amountVnd: 480000, category: '住宿', note: '民宿一晚', spentAt: new Date('2025-06-16T22:00:00') },
    { userId: user.id, amountVnd: 85000, category: '购物', note: '便利店零食', spentAt: new Date('2025-06-17T20:00:00') },
    { userId: user.id, amountVnd: 200000, category: '门票', note: '古芝隧道门票', spentAt: new Date('2025-06-17T10:00:00') },
  ]
  await prisma.expense.createMany({ data: expenses })
  const total = expenses.reduce((s, e) => s + Number(e.amountVnd), 0)
  console.log(`  ✔ Expenses: ${expenses.length} 笔，共 ${total.toLocaleString()} VND`)

  /* ── Checklist ────────────────────────────────────────────── */
  const tmpl1 = await prisma.checklistTemplate.create({
    data: { userId: user.id, name: '✈️ 出发前检查' },
  })
  const items1 = [
    '护照（有效期 > 6 个月）',
    '签证（落地签/电子签打印）',
    '购买越南盾（建议换 3000 万以上）',
    '安装 Grab（打车必备）',
    '下载 Google Maps 离线地图',
    '购买出行保险',
    '酒店预订确认单',
    '国际漫游或购买 eSIM',
    '充电宝（随身携带）',
    '防晒霜',
  ]
  for (let i = 0; i < items1.length; i++) {
    await prisma.checklistItem.create({
      data: { templateId: tmpl1.id, title: items1[i], sortOrder: i, done: i < 3 },
    })
  }

  const tmpl2 = await prisma.checklistTemplate.create({
    data: { userId: user.id, name: '🎒 行李清单' },
  })
  const items2 = [
    '换洗衣物（轻薄透气）',
    '拖鞋（海滩/民宿必备）',
    '雨伞或折叠雨衣',
    '常备药（止泻药、感冒药）',
    '转换插头（越南 A/C 型）',
    '速干毛巾',
    '相机 + 备用电池',
    '耳塞（夜间噪音较多）',
  ]
  for (let i = 0; i < items2.length; i++) {
    await prisma.checklistItem.create({
      data: { templateId: tmpl2.id, title: items2[i], sortOrder: i, done: i < 2 },
    })
  }
  console.log(`  ✔ Checklists: 2 套模板`)

  console.log('\n✅ Seed 完成！登录信息: admin / vietnam2024\n')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
