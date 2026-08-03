import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/pet/:id?',
    name: 'PetProfile',
    component: () => import('@/views/PetProfile.vue'),
    meta: { title: '宠物档案' }
  },
  {
    path: '/daily',
    name: 'DailyRecord',
    component: () => import('@/views/DailyRecord.vue'),
    meta: { title: '每日记录' }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/Dashboard.vue'),
    meta: { title: '数据分析' }
  },
  {
    path: '/vaccine',
    name: 'Vaccine',
    component: () => import('@/views/VaccineCalendar.vue'),
    meta: { title: '疫苗驱虫' }
  },
  {
    path: '/medication',
    name: 'Medication',
    component: () => import('@/views/MedicationManagement.vue'),
    meta: { title: '用药管理' }
  },
  {
    path: '/reports',
    name: 'MedicalReports',
    component: () => import('@/views/MedicalReports.vue'),
    meta: { title: '体检报告' }
  },
  {
    path: '/data',
    name: 'DataManagement',
    component: () => import('@/views/DataManagement.vue'),
    meta: { title: '数据管理' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue'),
    meta: { title: '设置' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '宠物健康管理系统'} - 宠物健康管理`
  next()
})

export default router
