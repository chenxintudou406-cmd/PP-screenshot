import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: App,
  },
  {
    path: '/capture',
    name: 'capture',
    component: () => import('./components/CaptureOverlay.vue'),
  },
  {
    path: '/pin',
    name: 'pin',
    component: () => import('./components/PinWindow.vue'),
  },
  {
    path: '/history',
    name: 'history',
    component: () => import('./components/HistoryPanel.vue'),
  },
  {
    path: '/panel',
    name: 'panel',
    component: () => import('./components/PinPanel.vue'),
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
