<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Plus, Trash2, RefreshCw } from 'lucide-vue-next'
import AppScreen from '@/components/ui/AppScreen.vue'
import GroupedSection from '@/components/ui/GroupedSection.vue'
import { useAuthStore } from '@/stores/auth'
import { fetchFxLatest, fetchExpenses, createExpense, deleteExpense, createFxSnapshot, type Expense, type FxSnapshot } from '@/api'
import { getApiErrorMessage } from '@/lib/http'

const auth = useAuthStore()
const fx = ref<FxSnapshot | null>(null)
const expenses = ref<Expense[]>([])
const total = ref(0)
const loading = ref(true)

/* converter */
const cnyInput = ref('')
const vndResult = computed(() => {
  const n = parseFloat(cnyInput.value)
  if (!n || !fx.value) return ''
  return Math.round(n * Number(fx.value.rate)).toLocaleString()
})

/* add expense sheet */
const showAdd = ref(false)
const newAmount = ref('')
const newCategory = ref('餐饮')
const newNote = ref('')
const saving = ref(false)
const CATEGORIES = ['餐饮', '交通', '住宿', '购物', '门票', '通讯', '其他']

/* manual fx update */
const newRate = ref('')
const savingFx = ref(false)

/* date grouping */
const grouped = computed(() => {
  const map = new Map<string, Expense[]>()
  for (const e of expenses.value) {
    const day = new Date(e.spentAt).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short' })
    if (!map.has(day)) map.set(day, [])
    map.get(day)!.push(e)
  }
  return map
})

const totalCny = computed(() => fx.value
  ? (total.value / Number(fx.value.rate)).toFixed(0)
  : '—')

onMounted(async () => {
  if (!auth.isAuthenticated) { loading.value = false; return }
  await load()
})

async function load() {
  loading.value = true
  try {
    const [fxData, expData] = await Promise.all([fetchFxLatest(), fetchExpenses()])
    fx.value = fxData
    expenses.value = expData.expenses
    total.value = expData.total
  } catch { /* silent */ }
  finally { loading.value = false }
}

async function onAddExpense() {
  const amt = parseFloat(newAmount.value)
  if (!amt) return
  saving.value = true
  try {
    const e = await createExpense({ amountVnd: amt, category: newCategory.value, note: newNote.value || undefined })
    expenses.value.unshift(e)
    total.value += amt
    showAdd.value = false
    newAmount.value = ''
    newNote.value = ''
  } catch (err) { alert(getApiErrorMessage(err)) }
  finally { saving.value = false }
}

async function onDelete(id: string, amt: number) {
  if (!confirm('删除这条记录？')) return
  await deleteExpense(id)
  expenses.value = expenses.value.filter(e => e.id !== id)
  total.value -= amt
}

async function onUpdateFx() {
  const r = parseFloat(newRate.value)
  if (!r) return
  savingFx.value = true
  try {
    fx.value = await createFxSnapshot({ fromCode: 'CNY', toCode: 'VND', rate: r })
    newRate.value = ''
  } catch (err) { alert(getApiErrorMessage(err)) }
  finally { savingFx.value = false }
}
</script>

<template>
  <AppScreen title="汇率与记账" subtitle="CNY ⇄ VND">
    <div v-if="!auth.isAuthenticated" class="py-20 text-center">
      <p class="t-caption" style="color: var(--text-secondary)">请先在设置中登录</p>
    </div>
    <template v-else>
      <!-- FX card -->
      <div class="mb-4 rounded-[16px] px-5 py-5"
        style="background: var(--bg-hero); box-shadow: var(--shadow-card)">
        <div class="t-micro mb-1 font-semibold uppercase" style="color: rgba(235,235,245,0.45); letter-spacing:0.08em">
          参考汇率
        </div>
        <div v-if="loading" class="t-caption" style="color:rgba(235,235,245,0.5)">加载中…</div>
        <div v-else-if="fx">
          <div class="t-section font-semibold tabular-nums" style="color:#ffffff">
            1 CNY = {{ Number(fx.rate).toLocaleString() }} VND
          </div>
          <div class="t-micro mt-1" style="color:rgba(235,235,245,0.5)">
            更新于 {{ new Date(fx.createdAt).toLocaleDateString('zh-CN') }}
          </div>
        </div>
        <div v-else class="t-caption" style="color:rgba(235,235,245,0.5)">暂无汇率</div>
      </div>

      <!-- Converter -->
      <GroupedSection title="快速换算">
        <div class="flex gap-3 p-4">
          <div class="flex-1">
            <div class="t-micro mb-1" style="color: var(--text-tertiary)">人民币 CNY</div>
            <input
              v-model="cnyInput" type="number" placeholder="0"
              class="w-full rounded-[10px] px-3 py-2.5 text-[22px] font-semibold tabular-nums outline-none"
              style="background: var(--bg-page); color: var(--text-primary); border: 1.5px solid var(--separator)"
            />
          </div>
          <div class="flex-1">
            <div class="t-micro mb-1" style="color: var(--text-tertiary)">越南盾 VND</div>
            <div class="flex w-full items-center rounded-[10px] px-3 py-2.5 text-[22px] font-semibold tabular-nums"
              style="background: var(--bg-page); color: var(--accent); border: 1.5px solid var(--separator); min-height: 50px">
              {{ vndResult || '0' }}
            </div>
          </div>
        </div>
      </GroupedSection>

      <!-- Total -->
      <GroupedSection title="消费汇总">
        <div class="flex items-center justify-between px-4 py-3.5">
          <span class="t-body" style="color: var(--text-primary)">本次旅行总计</span>
          <div class="text-right">
            <div class="t-body font-semibold tabular-nums" style="color: var(--text-primary)">
              {{ total.toLocaleString() }} VND
            </div>
            <div class="t-micro" style="color: var(--text-tertiary)">≈ ¥{{ totalCny }}</div>
          </div>
        </div>
      </GroupedSection>

      <!-- Manual FX update -->
      <GroupedSection title="手动更新汇率">
        <div class="flex gap-2 p-4">
          <input
            v-model="newRate" type="number" placeholder="例如 3420"
            class="flex-1 rounded-[10px] px-3 py-2.5 text-[17px] outline-none"
            style="background: var(--bg-page); color: var(--text-primary); border: 1.5px solid var(--separator)"
          />
          <button
            class="flex items-center gap-1.5 rounded-[10px] px-4 py-2.5 text-[15px] font-medium text-white"
            :disabled="savingFx"
            style="background: var(--accent)"
            @click="onUpdateFx"
          >
            <RefreshCw class="h-4 w-4" />
            更新
          </button>
        </div>
      </GroupedSection>

      <!-- Add expense button -->
      <button
        class="mb-4 flex w-full items-center justify-center gap-2 rounded-[12px] py-3.5 text-white"
        style="background: var(--accent); font-size:17px"
        @click="showAdd = !showAdd"
      >
        <Plus class="h-5 w-5" />
        记一笔
      </button>

      <!-- Add form -->
      <div v-if="showAdd" class="mb-4 overflow-hidden rounded-[14px]"
        style="background: var(--bg-elevated); box-shadow: var(--shadow-sm)">
        <div class="space-y-3 p-4">
          <div>
            <div class="t-micro mb-1" style="color: var(--text-tertiary)">金额 (VND)</div>
            <input v-model="newAmount" type="number" placeholder="0"
              class="w-full rounded-[10px] px-3 py-2.5 text-[22px] font-semibold tabular-nums outline-none"
              style="background: var(--bg-page); color: var(--text-primary); border: 1.5px solid var(--separator)" />
          </div>
          <div>
            <div class="t-micro mb-1" style="color: var(--text-tertiary)">分类</div>
            <div class="flex flex-wrap gap-2">
              <button v-for="c in CATEGORIES" :key="c"
                class="rounded-[980px] px-3 py-1 text-[13px] font-medium"
                :style="newCategory === c
                  ? 'background: var(--accent); color: #fff'
                  : 'background: var(--bg-page); color: var(--text-secondary)'"
                @click="newCategory = c">
                {{ c }}
              </button>
            </div>
          </div>
          <div>
            <div class="t-micro mb-1" style="color: var(--text-tertiary)">备注</div>
            <input v-model="newNote" type="text" placeholder="可选备注"
              class="w-full rounded-[10px] px-3 py-2.5 text-[17px] outline-none"
              style="background: var(--bg-page); color: var(--text-primary); border: 1.5px solid var(--separator)" />
          </div>
          <button
            class="w-full rounded-[10px] py-3 text-[17px] font-medium text-white"
            :disabled="saving"
            style="background: var(--accent)"
            @click="onAddExpense">
            {{ saving ? '保存中…' : '确认' }}
          </button>
        </div>
      </div>

      <!-- Expense list -->
      <div v-if="loading" class="py-16 text-center">
        <p class="t-caption" style="color: var(--text-tertiary)">加载中…</p>
      </div>
      <template v-else>
        <section v-for="[day, list] in grouped" :key="day" class="mb-6">
          <h2 class="t-micro mb-2 px-1 font-semibold" style="color: var(--text-tertiary)">{{ day }}</h2>
          <div class="overflow-hidden rounded-[12px]" style="background: var(--bg-elevated); box-shadow: var(--shadow-sm)">
            <div v-for="(exp, i) in list" :key="exp.id"
              class="flex items-center justify-between gap-3 px-4 py-3"
              :style="i < list.length - 1 ? 'border-bottom: 0.5px solid var(--separator)' : ''">
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <span class="rounded-[6px] px-2 py-0.5 text-[11px] font-semibold"
                    style="background: rgba(0,113,227,0.10); color: var(--accent)">
                    {{ exp.category ?? '其他' }}
                  </span>
                  <span class="t-caption truncate" style="color: var(--text-secondary)">{{ exp.note }}</span>
                </div>
              </div>
              <div class="flex items-center gap-3 shrink-0">
                <span class="tabular-nums font-semibold" style="font-size:15px; color: var(--text-primary)">
                  {{ Number(exp.amountVnd).toLocaleString() }}
                </span>
                <button @click="onDelete(exp.id, Number(exp.amountVnd))"
                  class="p-1" style="color: var(--text-tertiary)">
                  <Trash2 class="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
        <p v-if="expenses.length === 0" class="py-12 text-center t-caption" style="color: var(--text-tertiary)">
          暂无消费记录，点击「记一笔」开始记账
        </p>
      </template>
    </template>
  </AppScreen>
</template>
