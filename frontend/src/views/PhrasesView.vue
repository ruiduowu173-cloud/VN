<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Heart, Search, Volume2 } from 'lucide-vue-next'
import AppScreen from '@/components/ui/AppScreen.vue'
import { useAuthStore } from '@/stores/auth'
import { fetchPhrases, fetchCategories, toggleFavorite, type Phrase } from '@/api'

const auth = useAuthStore()
const phrases = ref<Phrase[]>([])
const categories = ref<string[]>([])
const activeCategory = ref<string | null>(null)
const query = ref('')
const loading = ref(true)

const filtered = computed(() => {
  let list = phrases.value
  if (activeCategory.value) list = list.filter(p => p.category === activeCategory.value)
  if (query.value.trim()) {
    const q = query.value.trim().toLowerCase()
    list = list.filter(p =>
      p.vi.toLowerCase().includes(q) ||
      p.zh.toLowerCase().includes(q) ||
      p.pinyin?.toLowerCase().includes(q)
    )
  }
  return list
})

const grouped = computed(() => {
  const map = new Map<string, Phrase[]>()
  for (const p of filtered.value) {
    if (!map.has(p.category)) map.set(p.category, [])
    map.get(p.category)!.push(p)
  }
  return map
})

onMounted(async () => {
  if (!auth.isAuthenticated) { loading.value = false; return }
  const [cats, phs] = await Promise.all([fetchCategories(), fetchPhrases()])
  categories.value = cats
  phrases.value = phs
  loading.value = false
})

async function onToggle(phrase: Phrase) {
  const updated = await toggleFavorite(phrase.id)
  const idx = phrases.value.findIndex(p => p.id === phrase.id)
  if (idx !== -1) phrases.value[idx] = updated
}

function speak(text: string) {
  if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'vi-VN'
    speechSynthesis.speak(u)
  }
}
</script>

<template>
  <AppScreen title="常用短语" subtitle="越文 · 中文对照">
    <!-- Not logged in -->
    <div v-if="!auth.isAuthenticated" class="py-20 text-center">
      <p class="t-caption" style="color: var(--text-secondary)">请先在设置中登录</p>
    </div>

    <template v-else>
      <!-- Search -->
      <div class="mb-4 relative">
        <Search
          class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
          style="color: var(--text-tertiary)" />
        <input
          v-model="query"
          type="search"
          placeholder="搜索短语…"
          class="w-full rounded-[11px] py-2.5 pl-9 pr-4 text-[17px] outline-none"
          style="
            background: var(--bg-elevated);
            color: var(--text-primary);
            border: 1.5px solid var(--separator);
            letter-spacing: -0.022em;
          "
        />
      </div>

      <!-- Category pills -->
      <div class="mb-4 flex gap-2 overflow-x-auto pb-1" style="scrollbar-width:none">
        <button
          class="shrink-0 rounded-[980px] px-4 py-1.5 text-[14px] font-medium transition-colors"
          :style="activeCategory === null
            ? 'background: var(--accent); color:#fff'
            : 'background: var(--bg-elevated); color: var(--text-secondary); box-shadow: var(--shadow-sm)'"
          @click="activeCategory = null"
        >全部</button>
        <button
          v-for="cat in categories" :key="cat"
          class="shrink-0 rounded-[980px] px-4 py-1.5 text-[14px] font-medium transition-colors"
          :style="activeCategory === cat
            ? 'background: var(--accent); color:#fff'
            : 'background: var(--bg-elevated); color: var(--text-secondary); box-shadow: var(--shadow-sm)'"
          @click="activeCategory = activeCategory === cat ? null : cat"
        >{{ cat }}</button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="py-16 text-center">
        <p class="t-caption" style="color: var(--text-tertiary)">加载中…</p>
      </div>

      <!-- Grouped phrases -->
      <template v-else>
        <section
          v-for="[cat, list] in grouped" :key="cat"
          class="mb-6"
        >
          <h2 class="t-micro mb-2 px-1 font-semibold uppercase"
            style="color: var(--text-tertiary); letter-spacing:0.06em">
            {{ cat }}
          </h2>
          <div class="overflow-hidden rounded-[12px]"
            style="background: var(--bg-elevated); box-shadow: var(--shadow-sm)">
            <div
              v-for="(phrase, i) in list" :key="phrase.id"
              class="px-4 py-3.5"
              :style="i < list.length - 1 ? 'border-bottom: 0.5px solid var(--separator)' : ''"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0 flex-1">
                  <!-- Vietnamese – primary, Display size -->
                  <div
                    class="font-medium leading-snug"
                    style="font-size:17px; color: var(--text-primary); letter-spacing:-0.022em">
                    {{ phrase.vi }}
                  </div>
                  <!-- Chinese -->
                  <div class="mt-0.5 t-caption" style="color: var(--text-secondary)">
                    {{ phrase.zh }}
                  </div>
                  <!-- Pinyin -->
                  <div v-if="phrase.pinyin" class="t-micro mt-0.5" style="color: var(--text-tertiary)">
                    {{ phrase.pinyin }}
                  </div>
                </div>
                <div class="flex shrink-0 items-center gap-2">
                  <!-- TTS -->
                  <button
                    class="rounded-full p-1.5 transition-colors"
                    style="color: var(--text-tertiary)"
                    @click="speak(phrase.vi)"
                    aria-label="朗读越南语"
                  >
                    <Volume2 class="h-4 w-4" />
                  </button>
                  <!-- Favorite -->
                  <button
                    class="rounded-full p-1.5 transition-colors"
                    :style="phrase.isFavorite ? 'color:#FF3B30' : 'color: var(--text-tertiary)'"
                    @click="onToggle(phrase)"
                    :aria-label="phrase.isFavorite ? '取消收藏' : '收藏'"
                  >
                    <Heart class="h-4 w-4" :fill="phrase.isFavorite ? 'currentColor' : 'none'" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div v-if="grouped.size === 0" class="py-16 text-center">
          <p class="t-caption" style="color: var(--text-tertiary)">没有匹配的短语</p>
        </div>
      </template>
    </template>
  </AppScreen>
</template>
