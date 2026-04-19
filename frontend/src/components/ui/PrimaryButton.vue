<script setup lang="ts">
defineProps<{
  label: string
  variant?: 'blue' | 'dark'
  type?: 'button' | 'submit'
}>()
</script>

<template>
  <button
    :type="type ?? 'button'"
    class="inline-flex min-h-[44px] w-full items-center justify-center rounded-[10px] px-4 text-[17px] font-normal transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
    :class="
      variant === 'dark'
        ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-black'
        : 'bg-[var(--accent)] text-white hover:opacity-90 active:opacity-80'
    "
  >
    {{ label }}
  </button>
</template>
