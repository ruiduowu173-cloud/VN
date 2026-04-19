import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { http } from '@/lib/http'

const TOKEN_KEY = 'vt-token'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null)
  const username = ref<string | null>(null)

  const isAuthenticated = computed(() => Boolean(token.value))

  function loadFromStorage() {
    try {
      token.value = localStorage.getItem(TOKEN_KEY)
    } catch {
      token.value = null
    }
  }

  function setSession(t: string, user?: { username: string }) {
    token.value = t
    if (user?.username) username.value = user.username
    try {
      localStorage.setItem(TOKEN_KEY, t)
    } catch {
      /* ignore */
    }
  }

  function clearSession() {
    token.value = null
    username.value = null
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* ignore */
    }
  }

  async function fetchMe() {
    if (!token.value) return
    try {
      const { data } = await http.get<{ user: { username: string } }>('/api/me')
      username.value = data.user?.username ?? null
    } catch {
      clearSession()
    }
  }

  return {
    token,
    username,
    isAuthenticated,
    loadFromStorage,
    setSession,
    clearSession,
    fetchMe,
  }
})
