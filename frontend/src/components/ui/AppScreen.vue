<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  hero?: boolean
}>()
</script>

<template>
  <!-- No own scroll/height — AppShell's <main> owns overflow-y-auto -->
  <div>
    <!-- Hero (black) header -->
    <header
      v-if="hero"
      class="px-5 pb-10 pt-safe"
      style="background: var(--bg-hero); color: #ffffff"
    >
      <div class="pt-6">
        <h1 class="t-section" style="color: #ffffff">{{ title }}</h1>
        <p v-if="subtitle" class="t-caption mt-1" style="color: rgba(235,235,245,0.6)">
          {{ subtitle }}
        </p>
      </div>
    </header>

    <!-- Standard header -->
    <header
      v-else
      class="px-5 pb-3 pt-safe"
      style="background: var(--bg-page)"
    >
      <div class="pt-5">
        <h1 class="t-tile" style="color: var(--text-primary)">{{ title }}</h1>
        <p v-if="subtitle" class="t-caption mt-1" style="color: var(--text-secondary)">
          {{ subtitle }}
        </p>
      </div>
    </header>

    <!-- Body: no overflow-y-auto, no min-h — just flow -->
    <div class="px-4 pb-6">
      <slot />
    </div>
  </div>
</template>
