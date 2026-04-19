import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'vt-theme'

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>('system')

  function effectiveDark(): boolean {
    if (mode.value === 'dark') return true
    if (mode.value === 'light') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  function applyDom() {
    const dark = effectiveDark()
    document.documentElement.classList.toggle('dark', dark)
  }

  function setMode(m: ThemeMode) {
    mode.value = m
    try {
      localStorage.setItem(STORAGE_KEY, m)
    } catch {
      /* ignore */
    }
    applyDom()
  }

  function initFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) as ThemeMode | null
      if (raw === 'light' || raw === 'dark' || raw === 'system') mode.value = raw
    } catch {
      /* ignore */
    }
    applyDom()
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (mode.value === 'system') applyDom()
    })
  }

  return { mode, setMode, initFromStorage, effectiveDark }
})
