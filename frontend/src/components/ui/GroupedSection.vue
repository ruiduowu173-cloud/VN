<script setup lang="ts">
defineProps<{
  title?: string
  dark?: boolean
}>()
</script>

<template>
  <section class="mb-6 last:mb-0">
    <h2
      v-if="title"
      class="t-micro mb-2 px-1 font-semibold uppercase"
      style="color: var(--text-tertiary); letter-spacing: 0.06em"
    >
      {{ title }}
    </h2>
    <div
      class="overflow-hidden rounded-[12px]"
      :style="dark
        ? 'background: var(--bg-dark-card); box-shadow: var(--shadow-sm)'
        : 'background: var(--bg-elevated); box-shadow: var(--shadow-sm)'"
    >
      <slot />
    </div>
  </section>
</template>
