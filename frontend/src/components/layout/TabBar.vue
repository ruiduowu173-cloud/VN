<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { Home, MessageCircle, Wallet, MapPinned, ListChecks, Settings } from 'lucide-vue-next'

const route = useRoute()

const tabs = [
  { name: 'home',      to: '/',          label: '首页', icon: Home },
  { name: 'phrases',   to: '/phrases',   label: '短语', icon: MessageCircle },
  { name: 'money',     to: '/money',     label: '记账', icon: Wallet },
  { name: 'trips',     to: '/trips',     label: '行程', icon: MapPinned },
  { name: 'checklist', to: '/checklist', label: '清单', icon: ListChecks },
  { name: 'settings',  to: '/settings',  label: '设置', icon: Settings },
]

function isActive(name: string) {
  return route.name === name
}
</script>

<template>
  <nav
    class="pointer-events-auto fixed bottom-0 left-0 right-0 z-[100]"
    style="
      background: var(--tab-bar-bg);
      backdrop-filter: var(--nav-blur);
      -webkit-backdrop-filter: var(--nav-blur);
      border-top: 0.5px solid var(--tab-bar-border);
    "
    aria-label="主导航"
  >
    <ul
      class="mx-auto flex max-w-lg items-stretch justify-around"
      style="padding-bottom: env(safe-area-inset-bottom, 0px)"
    >
      <li v-for="tab in tabs" :key="tab.name" class="flex min-w-0 flex-1">
        <RouterLink
          :to="tab.to"
          class="flex min-h-[49px] w-full flex-col items-center justify-center gap-[3px] px-1 py-1 transition-colors"
          :style="isActive(tab.name)
            ? 'color: var(--accent)'
            : 'color: var(--text-tertiary)'"
        >
          <component
            :is="tab.icon"
            class="h-[26px] w-[26px] shrink-0"
            stroke-width="1.5"
            aria-hidden="true"
          />
          <span
            class="truncate"
            style="font-size: 10px; font-weight: 500; letter-spacing: 0.01em; line-height: 1.2"
          >
            {{ tab.label }}
          </span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
