<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  separator?: boolean
}>()
</script>

<template>
  <div
    class="flex min-h-[44px] items-center justify-between gap-3 px-4 py-3"
    :style="separator !== false
      ? 'border-bottom: 0.5px solid var(--separator)'
      : ''"
    style="last:border-bottom: none"
  >
    <div class="min-w-0 flex-1">
      <div class="t-body truncate" style="color: var(--text-primary)">{{ title }}</div>
      <div
        v-if="subtitle"
        class="t-caption mt-0.5 truncate"
        style="color: var(--text-secondary)"
      >
        {{ subtitle }}
      </div>
    </div>
    <div class="shrink-0" style="color: var(--text-tertiary)">
      <slot name="trailing" />
    </div>
  </div>
</template>
