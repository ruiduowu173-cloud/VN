<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { TrendingUp, MessageCircle, MapPinned, ListChecks, ChevronRight } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { fetchFxLatest, fetchTrips, fetchExpenses, type Trip, type FxSnapshot } from '@/api'

const auth = useAuthStore()

const fx = ref<FxSnapshot | null>(null)
const trip = ref<Trip | null>(null)
const totalVnd = ref(0)
const loading = ref(true)

const rate = computed(() => fx.value ? Number(fx.value.rate).toLocaleString('zh-CN') : '—')
const fxDate = computed(() => fx.value
  ? new Date(fx.value.createdAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
  : '')

const tripCountdown = computed(() => {
  if (!trip.value?.startDate) return null
  const diff = Math.ceil((new Date(trip.value.startDate).getTime() - Date.now()) / 86400000)
  if (diff < 0) return '旅行进行中'
  if (diff === 0) return '今天出发！'
  return `还有 ${diff} 天`
})

const totalCny = computed(() => totalVnd.value
  ? (totalVnd.value / Number(fx.value?.rate ?? 3420)).toFixed(0)
  : '0')

onMounted(async () => {
  if (!auth.isAuthenticated) { loading.value = false; return }
  try {
    const [fxData, trips, expData] = await Promise.all([
      fetchFxLatest(),
      fetchTrips(),
      fetchExpenses(),
    ])
    fx.value = fxData
    trip.value = trips[0] ?? null
    totalVnd.value = expData.total
  } catch { /* silent */ }
  finally { loading.value = false }
})
</script>

<template>
  <!-- Not logged in -->
  <div v-if="!auth.isAuthenticated" class="flex flex-col items-center justify-center gap-4 px-6 py-32"
    style="background: var(--bg-hero)">
    <div class="text-center">
      <div class="t-section mb-3" style="color:#ffffff">越南出行</div>
      <div class="t-caption" style="color: rgba(235,235,245,0.6)">请先在设置中登录以查看数据</div>
    </div>
    <RouterLink to="/settings"
      class="mt-4 inline-flex items-center rounded-[8px] px-5 py-2.5 text-white"
      style="background: var(--accent); font-size:17px">
      前往设置
    </RouterLink>
  </div>

  <!-- Main dashboard（高度交给外层 main 滚动，避免与底部 Tab 重叠抢事件） -->
  <div v-else class="flex flex-col pb-2" style="background: var(--bg-page)">
    <!-- ── Hero ── -->
    <section class="px-5 pb-8 pt-safe" style="background: var(--bg-hero)">
      <div class="pt-6">
        <div class="t-micro mb-2 font-semibold uppercase" style="color: rgba(235,235,245,0.45); letter-spacing:0.1em">
          越南出行助手
        </div>
        <h1 class="t-section" style="color:#ffffff">胡志明市之旅</h1>
        <p class="t-caption mt-1" style="color: rgba(235,235,245,0.6)">
          自用 · 短语 · 汇率 · 行程 · 清单
        </p>
      </div>
    </section>

    <!-- ── FX rate ── -->
    <section class="px-4 pt-4">
      <div
        class="relative overflow-hidden rounded-[16px] px-5 py-5"
        style="background: var(--bg-elevated); box-shadow: var(--shadow-card)"
      >
        <div class="flex items-start justify-between">
          <div>
            <div class="t-micro mb-1 font-semibold uppercase" style="color: var(--text-tertiary); letter-spacing:0.06em">
              今日汇率
            </div>
            <div v-if="loading" class="t-tile mt-1" style="color: var(--text-tertiary)">加载中…</div>
            <div v-else-if="fx">
              <span class="t-section font-semibold tabular-nums" style="color: var(--text-primary)">
                1 CNY&nbsp;=&nbsp;{{ rate }}&nbsp;VND
              </span>
            </div>
            <div v-else class="t-caption" style="color: var(--text-secondary)">
              暂无汇率数据
            </div>
            <div v-if="fxDate" class="t-micro mt-1" style="color: var(--text-tertiary)">
              更新于 {{ fxDate }}
            </div>
          </div>
          <div class="rounded-full p-2.5" style="background: rgba(0,113,227,0.1)">
            <TrendingUp class="h-5 w-5" style="color: var(--accent)" />
          </div>
        </div>

        <!-- mini converter -->
        <div v-if="fx"
          class="mt-4 rounded-[10px] px-4 py-3"
          style="background: var(--bg-page)">
          <div class="t-caption flex items-center justify-between" style="color: var(--text-secondary)">
            <span>本次旅行消费合计</span>
            <span class="tabular-nums font-semibold" style="color: var(--text-primary)">
              {{ totalVnd.toLocaleString() }} VND
            </span>
          </div>
          <div class="t-micro mt-1 text-right" style="color: var(--text-tertiary)">
            ≈ ¥{{ totalCny }}
          </div>
        </div>
      </div>
    </section>

    <!-- ── Upcoming trip ── -->
    <section v-if="trip" class="px-4 pt-4">
      <RouterLink to="/trips" class="block">
        <div
          class="overflow-hidden rounded-[16px] px-5 py-5"
          style="background: var(--bg-hero); box-shadow: var(--shadow-card)"
        >
          <div class="flex items-start justify-between">
            <div class="min-w-0 flex-1">
              <div class="t-micro mb-1 font-semibold uppercase" style="color: rgba(235,235,245,0.5); letter-spacing:0.06em">
                行程计划
              </div>
              <div class="t-subhead font-semibold" style="color:#ffffff">{{ trip.title }}</div>
              <div class="t-caption mt-1" style="color: rgba(235,235,245,0.6)">
                {{ trip._count?.days ?? 0 }} 天行程
                <span v-if="trip.startDate">
                  · {{ new Date(trip.startDate).toLocaleDateString('zh-CN',{month:'short',day:'numeric'}) }}
                  — {{ new Date(trip.endDate!).toLocaleDateString('zh-CN',{month:'short',day:'numeric'}) }}
                </span>
              </div>
            </div>
            <div class="ml-3 shrink-0">
              <div v-if="tripCountdown"
                class="rounded-[980px] px-3 py-1 text-center"
                style="background: var(--accent); color:#fff; font-size:12px; font-weight:600; white-space:nowrap">
                {{ tripCountdown }}
              </div>
            </div>
          </div>
          <div class="mt-3 flex items-center gap-1" style="color: rgba(10,132,255,1)">
            <span style="font-size:14px; letter-spacing:-0.014em">查看行程</span>
            <ChevronRight class="h-3.5 w-3.5" />
          </div>
        </div>
      </RouterLink>
    </section>

    <!-- ── Quick grid ── -->
    <section class="px-4 pt-4 pb-8" style="padding-bottom: calc(2rem + 60px + env(safe-area-inset-bottom,0px))">
      <div class="t-micro mb-3 px-1 font-semibold uppercase" style="color: var(--text-tertiary); letter-spacing:0.06em">
        快速入口
      </div>
      <div class="grid grid-cols-2 gap-3">
        <RouterLink
          v-for="item in [
            { to:'/phrases',   icon: MessageCircle, label:'常用短语', desc:'越文·中文对照', color:'rgba(52,199,89,0.12)', iconColor:'#34C759' },
            { to:'/money',     icon: TrendingUp,    label:'汇率记账', desc:'CNY ⇄ VND', color:'rgba(0,113,227,0.10)', iconColor:'#0071e3' },
            { to:'/trips',     icon: MapPinned,     label:'行程地点', desc:'按天整理',  color:'rgba(255,159,10,0.12)', iconColor:'#FF9F0A' },
            { to:'/checklist', icon: ListChecks,    label:'备忘清单', desc:'入境·物品', color:'rgba(175,82,222,0.12)',  iconColor:'#AF52DE' },
          ]"
          :key="item.to"
          :to="item.to"
          class="block rounded-[14px] no-underline outline-none ring-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          style="background: var(--bg-elevated); box-shadow: var(--shadow-sm); -webkit-tap-highlight-color: transparent"
        >
          <div class="flex flex-col gap-3 p-4">
            <div
              class="flex h-10 w-10 items-center justify-center rounded-[10px]"
              :style="{ background: item.color }"
            >
              <component :is="item.icon" class="h-5 w-5" :style="{ color: item.iconColor }" stroke-width="1.75" />
            </div>
            <div>
              <div class="font-semibold" style="color: var(--text-primary); font-size:15px; letter-spacing:-0.02em">
                {{ item.label }}
              </div>
              <div class="t-micro mt-0.5" style="color: var(--text-secondary)">{{ item.desc }}</div>
            </div>
          </div>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
