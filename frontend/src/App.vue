<script setup lang="ts">
import { onMounted } from 'vue'
import AppShell from '@/components/layout/AppShell.vue'
import { useThemeStore } from '@/stores/theme'
import { useAuthStore } from '@/stores/auth'

const theme = useThemeStore()
const auth = useAuthStore()

onMounted(() => {
  theme.initFromStorage()
  auth.loadFromStorage()
  void auth.fetchMe()
})
</script>

<template>
  <AppShell />
</template>
