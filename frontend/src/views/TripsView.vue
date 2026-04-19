<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { MapPin, ChevronRight, ExternalLink } from 'lucide-vue-next'
import AppScreen from '@/components/ui/AppScreen.vue'
import { useAuthStore } from '@/stores/auth'
import { fetchTrips, fetchTrip, type Trip } from '@/api'

const auth = useAuthStore()
const trips = ref<Trip[]>([])
const selected = ref<Trip | null>(null)
const loading = ref(true)
const detailLoading = ref(false)
const expandedDays = ref<Set<number>>(new Set([0]))

onMounted(async () => {
  if (!auth.isAuthenticated) { loading.value = false; return }
  trips.value = await fetchTrips()
  if (trips.value[0]) await loadDetail(trips.value[0].id)
  loading.value = false
})

async function loadDetail(id: string) {
  detailLoading.value = true
  selected.value = await fetchTrip(id)
  detailLoading.value = false
  expandedDays.value = new Set([0])
}

function toggleDay(index: number) {
  if (expandedDays.value.has(index)) expandedDays.value.delete(index)
  else expandedDays.value.add(index)
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', weekday: 'short' })
}

const TAG_COLORS: Record<string, string> = {
  '景点': 'rgba(0,113,227,0.12)',
  '美食': 'rgba(52,199,89,0.12)',
  '购物': 'rgba(255,159,10,0.12)',
  '交通': 'rgba(175,82,222,0.12)',
  '住宿': 'rgba(255,69,58,0.12)',
  '机场': 'rgba(100,100,100,0.12)',
  '历史': 'rgba(162,113,0,0.12)',
  '夜生活': 'rgba(255,45,85,0.12)',
  '一日游': 'rgba(48,176,199,0.12)',
  '自然': 'rgba(52,199,89,0.12)',
}
function tagColor(t: string) {
  return TAG_COLORS[t] ?? 'rgba(0,0,0,0.06)'
}
</script>

<template>
  <AppScreen title="行程" subtitle="越南·胡志明市之旅">
    <div v-if="!auth.isAuthenticated" class="py-20 text-center">
      <p class="t-caption" style="color: var(--text-secondary)">请先在设置中登录</p>
    </div>
    <div v-else-if="loading" class="py-20 text-center">
      <p class="t-caption" style="color: var(--text-tertiary)">加载中…</p>
    </div>
    <template v-else>
      <!-- Trip selector (if multiple) -->
      <div v-if="trips.length > 1" class="mb-4 flex gap-2 overflow-x-auto pb-1">
        <button v-for="t in trips" :key="t.id"
          class="shrink-0 rounded-[980px] px-4 py-1.5 text-[14px] font-medium"
          :style="selected?.id === t.id
            ? 'background: var(--accent); color:#fff'
            : 'background: var(--bg-elevated); color: var(--text-secondary); box-shadow: var(--shadow-sm)'"
          @click="loadDetail(t.id)">
          {{ t.title }}
        </button>
      </div>

      <!-- Trip header card -->
      <div v-if="selected" class="mb-5 rounded-[16px] px-5 py-5"
        style="background: var(--bg-hero); box-shadow: var(--shadow-card)">
        <div class="t-micro mb-1 font-semibold uppercase" style="color:rgba(235,235,245,0.45); letter-spacing:0.08em">
          行程计划
        </div>
        <div class="t-tile font-semibold" style="color:#ffffff">{{ selected.title }}</div>
        <div class="t-caption mt-1 flex items-center gap-3" style="color:rgba(235,235,245,0.6)">
          <span v-if="selected.startDate">
            {{ formatDate(selected.startDate) }} — {{ formatDate(selected.endDate!) }}
          </span>
          <span>{{ selected.days?.length ?? 0 }} 天</span>
        </div>
      </div>

      <!-- Days timeline -->
      <div v-if="selected" class="space-y-3">
        <div v-for="day in selected.days" :key="day.id"
          class="overflow-hidden rounded-[14px]"
          style="background: var(--bg-elevated); box-shadow: var(--shadow-sm)">
          <!-- Day header -->
          <button
            class="flex w-full items-center justify-between px-4 py-3.5 text-left"
            @click="toggleDay(day.dayIndex)">
            <div class="flex items-center gap-3">
              <div class="flex h-8 w-8 items-center justify-center rounded-full text-white"
                style="background: var(--accent); font-size:13px; font-weight:700">
                {{ day.dayIndex + 1 }}
              </div>
              <div>
                <div class="font-semibold" style="font-size:15px; color: var(--text-primary)">
                  第 {{ day.dayIndex + 1 }} 天
                </div>
                <div class="t-micro" style="color: var(--text-tertiary)">{{ formatDate(day.date) }}</div>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="t-micro" style="color: var(--text-tertiary)">{{ day.places.length }} 个地点</span>
              <ChevronRight
                class="h-4 w-4 transition-transform"
                :class="expandedDays.has(day.dayIndex) ? 'rotate-90' : ''"
                style="color: var(--text-tertiary)" />
            </div>
          </button>

          <!-- Places -->
          <div v-if="expandedDays.has(day.dayIndex)"
            style="border-top: 0.5px solid var(--separator)">
            <div
              v-for="(place, pi) in day.places" :key="place.id"
              class="flex items-start gap-3 px-4 py-3.5"
              :style="pi < day.places.length - 1 ? 'border-bottom: 0.5px solid var(--separator)' : ''">
              <!-- timeline dot -->
              <div class="mt-1 flex flex-col items-center">
                <div class="h-2 w-2 rounded-full" style="background: var(--accent); flex-shrink:0"></div>
                <div v-if="pi < day.places.length - 1"
                  class="mt-1 w-px flex-1"
                  style="background: var(--separator); min-height: 20px"></div>
              </div>
              <div class="min-w-0 flex-1">
                <div class="font-medium" style="font-size:15px; color: var(--text-primary)">{{ place.name }}</div>
                <div v-if="place.address" class="t-micro mt-0.5" style="color: var(--text-tertiary)">
                  {{ place.address }}
                </div>
                <div class="mt-1.5 flex flex-wrap gap-1.5">
                  <span
                    v-for="tag in (place.tags ?? [])" :key="tag"
                    class="rounded-[6px] px-2 py-0.5 text-[11px] font-medium"
                    :style="`background: ${tagColor(tag)}; color: var(--text-secondary)`">
                    {{ tag }}
                  </span>
                </div>
              </div>
              <a v-if="place.mapUrl" :href="place.mapUrl" target="_blank" rel="noopener"
                class="shrink-0 mt-0.5 p-1 rounded" style="color: var(--accent)">
                <ExternalLink class="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <p v-if="!selected && !loading" class="py-12 text-center t-caption" style="color: var(--text-tertiary)">
        暂无行程数据
      </p>
    </template>
  </AppScreen>
</template>
