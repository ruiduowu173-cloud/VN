<script setup lang="ts">
import { ref, computed } from 'vue'
import AppScreen from '@/components/ui/AppScreen.vue'
import GroupedSection from '@/components/ui/GroupedSection.vue'
import { useThemeStore, type ThemeMode } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'
import { http, getApiErrorMessage } from '@/lib/http'

const theme = useThemeStore()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const message = ref('')
const loading = ref(false)

/** 浏览器自动填充时 v-model 可能未同步，提交前从原生 input 再读一遍 */
const usernameEl = ref<HTMLInputElement | null>(null)
const passwordEl = ref<HTMLInputElement | null>(null)

function readCredentials() {
  const u = (usernameEl.value?.value ?? username.value).trim()
  const p = passwordEl.value?.value ?? password.value
  return { username: u, password: p }
}

const apiBase = computed(() => import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000')

const themeOptions: { value: ThemeMode; label: string }[] = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
  { value: 'system', label: '跟随系统' },
]

async function register() {
  message.value = ''
  loading.value = true
  try {
    const cred = readCredentials()
    const { data } = await http.post<{ token: string; user: { username: string } }>('/auth/register', cred)
    auth.setSession(data.token, { username: data.user.username })
    message.value = '注册成功，已登录'
  } catch (e) { message.value = getApiErrorMessage(e) }
  finally { loading.value = false }
}

async function login() {
  message.value = ''
  loading.value = true
  try {
    const cred = readCredentials()
    const { data } = await http.post<{ token: string; user: { username: string } }>('/auth/login', cred)
    auth.setSession(data.token, { username: data.user.username })
    message.value = '已登录'
  } catch (e) { message.value = getApiErrorMessage(e) }
  finally { loading.value = false }
}

function logout() {
  auth.clearSession()
  message.value = '已退出'
}
</script>

<template>
  <AppScreen title="设置" subtitle="外观与账户">
    <!-- Appearance -->
    <GroupedSection title="外观">
      <div class="flex p-3 gap-2">
        <button
          v-for="opt in themeOptions" :key="opt.value"
          class="flex-1 rounded-[10px] py-2.5 text-[14px] font-medium transition-colors"
          :style="theme.mode === opt.value
            ? 'background: var(--accent); color: #fff'
            : 'background: var(--bg-page); color: var(--text-secondary)'"
          @click="theme.setMode(opt.value)"
        >{{ opt.label }}</button>
      </div>
    </GroupedSection>

    <!-- Auth status -->
    <GroupedSection title="当前状态">
      <div class="flex items-center justify-between px-4 py-3.5">
        <span class="t-body" style="color: var(--text-primary)">
          {{ auth.isAuthenticated ? `已登录：${auth.username ?? 'admin'}` : '未登录' }}
        </span>
        <span v-if="auth.isAuthenticated"
          class="h-2 w-2 rounded-full" style="background: #34C759"></span>
      </div>
      <div v-if="auth.isAuthenticated"
        class="px-4 pb-3.5 border-t" style="border-color: var(--separator)">
        <button
          class="mt-3 w-full rounded-[10px] py-2.5 text-[17px] font-medium transition-opacity"
          style="background: rgba(255,59,48,0.1); color: #FF3B30"
          @click="logout">
          退出登录
        </button>
      </div>
    </GroupedSection>

    <!-- Login / Register form（原生 name + ref，避免自动填充与 v-model 不同步） -->
    <GroupedSection v-if="!auth.isAuthenticated" title="登录账户">
      <form class="space-y-3 p-4" autocomplete="on" @submit.prevent="login">
        <div>
          <div class="t-micro mb-1" style="color: var(--text-tertiary)">用户名</div>
          <input
            id="login-username"
            ref="usernameEl"
            v-model="username"
            name="username"
            type="text"
            autocomplete="username"
            placeholder="admin"
            class="w-full rounded-[10px] px-3 py-2.5 text-[17px] outline-none"
            style="background: var(--bg-page); color: var(--text-primary); border: 1.5px solid var(--separator)"
          />
        </div>
        <div>
          <div class="t-micro mb-1" style="color: var(--text-tertiary)">密码</div>
          <input
            id="login-password"
            ref="passwordEl"
            v-model="password"
            name="password"
            type="password"
            autocomplete="current-password"
            placeholder="vietnam2024"
            class="w-full rounded-[10px] px-3 py-2.5 text-[17px] outline-none"
            style="background: var(--bg-page); color: var(--text-primary); border: 1.5px solid var(--separator)"
          />
        </div>
        <p v-if="message" class="t-caption" style="color: var(--accent)">{{ message }}</p>
        <button
          type="submit"
          class="w-full rounded-[10px] py-3 text-[17px] font-medium text-white transition-opacity"
          :disabled="loading"
          style="background: var(--accent)">
          {{ loading ? '请稍候…' : '登录' }}
        </button>
        <button
          type="button"
          class="w-full rounded-[10px] py-3 text-[17px] font-medium text-white transition-opacity"
          :disabled="loading"
          style="background: #1d1d1f"
          @click="register">
          注册（仅首位用户）
        </button>
        <p class="t-micro text-center" style="color: var(--text-tertiary)">
          默认账号：admin / vietnam2024
        </p>
      </form>
    </GroupedSection>

    <!-- API info -->
    <GroupedSection title="后端">
      <div class="flex items-center justify-between px-4 py-3.5">
        <span class="t-body" style="color: var(--text-primary)">API 地址</span>
        <span class="t-caption" style="color: var(--text-tertiary)">{{ apiBase }}</span>
      </div>
    </GroupedSection>

    <p class="mt-6 px-2 text-center t-micro" style="color: var(--text-tertiary)">
      UI 基于 DESIGN.md（Apple 风格）· 自用越南出行助手
    </p>
  </AppScreen>
</template>
