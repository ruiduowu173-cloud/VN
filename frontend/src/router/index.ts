import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/HomeView.vue'),
      meta: { title: '首页', tab: true, icon: 'home', tabOrder: 0 },
    },
    {
      path: '/phrases',
      name: 'phrases',
      component: () => import('../views/PhrasesView.vue'),
      meta: { title: '短语', tab: true, icon: 'message', tabOrder: 1 },
    },
    {
      path: '/money',
      name: 'money',
      component: () => import('../views/MoneyView.vue'),
      meta: { title: '记账', tab: true, icon: 'wallet', tabOrder: 2 },
    },
    {
      path: '/trips',
      name: 'trips',
      component: () => import('../views/TripsView.vue'),
      meta: { title: '行程', tab: true, icon: 'map', tabOrder: 3 },
    },
    {
      path: '/checklist',
      name: 'checklist',
      component: () => import('../views/ChecklistView.vue'),
      meta: { title: '清单', tab: true, icon: 'list', tabOrder: 4 },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../views/SettingsView.vue'),
      meta: { title: '设置', tab: true, icon: 'settings', tabOrder: 5 },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
