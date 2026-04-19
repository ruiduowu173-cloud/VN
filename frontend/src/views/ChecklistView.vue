<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { CheckCircle2, Circle } from 'lucide-vue-next'
import AppScreen from '@/components/ui/AppScreen.vue'
import { useAuthStore } from '@/stores/auth'
import { fetchChecklists, toggleChecklistItem, type ChecklistTemplate } from '@/api'

const auth = useAuthStore()
const templates = ref<ChecklistTemplate[]>([])
const activeId = ref<string | null>(null)
const loading = ref(true)

const active = computed(() => templates.value.find(t => t.id === activeId.value) ?? null)
const progress = computed(() => {
  if (!active.value) return 0
  const done = active.value.items.filter(i => i.done).length
  return active.value.items.length ? Math.round((done / active.value.items.length) * 100) : 0
})
const doneCount = computed(() => active.value?.items.filter(i => i.done).length ?? 0)

onMounted(async () => {
  if (!auth.isAuthenticated) { loading.value = false; return }
  templates.value = await fetchChecklists()
  if (templates.value[0]) activeId.value = templates.value[0].id
  loading.value = false
})

async function onToggle(itemId: string) {
  const updated = await toggleChecklistItem(itemId)
  const tmpl = templates.value.find(t => t.id === activeId.value)
  if (!tmpl) return
  const idx = tmpl.items.findIndex(i => i.id === itemId)
  if (idx !== -1) tmpl.items[idx] = updated
}
</script>

<template>
  <AppScreen title="备忘清单" subtitle="出行 · 物品">
    <div v-if="!auth.isAuthenticated" class="py-20 text-center">
      <p class="t-caption" style="color: var(--text-secondary)">请先在设置中登录</p>
    </div>
    <div v-else-if="loading" class="py-20 text-center">
      <p class="t-caption" style="color: var(--text-tertiary)">加载中…</p>
    </div>
    <template v-else>
      <!-- Template tabs -->
      <div class="mb-4 flex gap-2 overflow-x-auto pb-1" style="scrollbar-width:none">
        <button
          v-for="t in templates" :key="t.id"
          class="shrink-0 rounded-[980px] px-4 py-1.5 text-[14px] font-medium transition-colors"
          :style="activeId === t.id
            ? 'background: var(--accent); color:#fff'
            : 'background: var(--bg-elevated); color: var(--text-secondary); box-shadow: var(--shadow-sm)'"
          @click="activeId = t.id"
        >{{ t.name }}</button>
      </div>

      <!-- Progress card -->
      <div v-if="active" class="mb-5 rounded-[16px] px-5 py-5"
        style="background: var(--bg-hero); box-shadow: var(--shadow-card)">
        <div class="flex items-start justify-between mb-3">
          <div>
            <div class="t-tile font-semibold" style="color:#ffffff">{{ active.name }}</div>
            <div class="t-caption mt-1" style="color:rgba(235,235,245,0.6)">
              {{ doneCount }} / {{ active.items.length }} 项已完成
            </div>
          </div>
          <div class="text-right">
            <div class="tabular-nums font-bold" style="font-size:32px; color:#ffffff; line-height:1">{{ progress }}%</div>
            <div class="t-micro" style="color:rgba(235,235,245,0.4)">完成</div>
          </div>
        </div>
        <!-- Progress bar -->
        <div class="overflow-hidden rounded-full h-1.5" style="background: rgba(255,255,255,0.15)">
          <div
            class="h-full rounded-full transition-all duration-500"
            style="background: var(--accent)"
            :style="{ width: `${progress}%` }"
          />
        </div>
      </div>

      <!-- Items -->
      <div v-if="active" class="overflow-hidden rounded-[14px]"
        style="background: var(--bg-elevated); box-shadow: var(--shadow-sm)">
        <div
          v-for="(item, i) in active.items" :key="item.id"
          class="flex cursor-pointer items-center gap-3 px-4 py-3.5 transition-opacity active:opacity-70"
          :style="i < active.items.length - 1 ? 'border-bottom: 0.5px solid var(--separator)' : ''"
          @click="onToggle(item.id)"
        >
          <component
            :is="item.done ? CheckCircle2 : Circle"
            class="h-[22px] w-[22px] shrink-0 transition-colors"
            :style="item.done ? 'color: #34C759' : 'color: var(--text-tertiary)'"
            stroke-width="1.75"
          />
          <span
            class="flex-1 t-body"
            :style="item.done
              ? 'color: var(--text-tertiary); text-decoration: line-through'
              : 'color: var(--text-primary)'"
          >{{ item.title }}</span>
        </div>
      </div>

      <p v-if="!active && templates.length === 0"
        class="py-12 text-center t-caption" style="color: var(--text-tertiary)">
        暂无清单数据
      </p>
    </template>
  </AppScreen>
</template>
