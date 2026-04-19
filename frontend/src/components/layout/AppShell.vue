<script setup lang="ts">
import TabBar from './TabBar.vue'
</script>

<template>
  <div style="display:flex; flex-direction:column; height:100dvh; background:var(--bg-page); color:var(--text-primary)">
    <main
      style="flex:1 1 0%; min-height:0; overflow-y:auto; overscroll-behavior-y:contain;
             padding-bottom:calc(3.5rem + env(safe-area-inset-bottom, 0px))"
    >
      <!-- key 保证路由切换时组件正确重建，去掉 Transition 避免 Tailwind v4 未生成 opacity-0 导致白屏 -->
      <RouterView v-slot="{ Component, route }">
        <component :is="Component" :key="route.fullPath" />
      </RouterView>
    </main>
    <TabBar />
  </div>
</template>
