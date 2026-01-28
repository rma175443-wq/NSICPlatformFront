import { createRouter, createWebHistory } from 'vue-router'
import Login from '@/views/Login.vue'
import MainLayout from '@/views/MainLayout.vue'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { title: '登录' }
  },
  {
    path: '/main',
    name: 'MainLayout',
    component: MainLayout,
    redirect: '/main/home',
    children: [
      // 首页
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/Home/Home.vue'),
        meta: { 
          title: '首页', 
          menuKey: 'home'
        }
      },
      {
        path: 'physical-exam-config',
        name: 'PhysicalExamConfig',
        component: () => import('@/views/Home/PhysicalExamConfig.vue'),
        meta: { title: '体检年度配置', menuKey: 'physical-exam-config' }
      },
      // 报告管理
      {
        path: 'exam-completion-stats',
        name: 'ExamCompletionStats',
        component: () => import('@/views/ReportMessage/ExamCompletionStats.vue'),
        meta: { title: '体检完成情况统计表', menuKey: 'exam-completion-stats' }
      },
      {
        path: 'exam-cost-detail',
        name: 'ExamCostDetail',
        component: () => import('@/views/ReportMessage/ExamCostDetail.vue'),
        meta: { title: '体检费用明细表', menuKey: 'exam-cost-detail' }
      },
      {
        path: 'follow-up-detail',
        name: 'FollowUpDetail',
        component: () => import('@/views/ReportMessage/FollowUpDetail.vue'),
        meta: { title: '随访随诊明细表', menuKey: 'follow-up-detail' }
      },
      {
        path: 'exam-package-distribution',
        name: 'ExamPackageDistribution',
        component: () => import('@/views/ReportMessage/ExamPackageDistribution.vue'),
        meta: { title: '体检套餐人数分布', menuKey: 'exam-package-distribution' }
      },
      // 团检报告
      {
        path: 'group-report-generation',
        name: 'GroupReportGeneration',
        component: () => import('@/views/TeamCheckReport/GroupReportGeneration.vue'),
        meta: { title: '团检报告生成', menuKey: 'group-report-generation' }
      },
      {
        path: 'disease-personnel-stats',
        name: 'DiseasePersonnelStats',
        component: () => import('@/views/TeamCheckReport/DiseasePersonnelStats.vue'),
        meta: { title: '疾病人员统计分析', menuKey: 'disease-personnel-stats' }
      },
      {
        path: 'unit-disease-stats',
        name: 'UnitDiseaseStats',
        component: () => import('@/views/TeamCheckReport/UnitDiseaseStats.vue'),
        meta: { title: '单位疾病统计分析', menuKey: 'unit-disease-stats' }
      },
      // 结算管理
      {
        path: 'settlement',
        name: 'Settlement',
        component: () => import('@/views/SettlementMessage/Settlement.vue'),
        meta: { title: '结算管理', menuKey: 'settlement' }
      },
      // 账号管理
      {
        path: 'account',
        name: 'Account',
        component: () => import('@/views/Account.vue'),
        meta: { title: '账号管理', menuKey: 'account' }
      },
      //医院账号管理
      {
        path: 'hospital-account',
        name: 'HospitalAccount',
        component: () => import('@/views/MSPage/Account.vue'),
        meta: { title: '医院账号管理', menuKey: 'hospital-account' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/404.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 南山互通平台`
  }

  // 登录验证
  if (to.path === '/login') {
    const token = sessionStorage.getItem('token')
    if (token && token.trim() !== '' && token !== 'null' && token !== 'undefined') {
      next('/main')
      return
    }
  }

  if (to.path !== '/login' && to.path !== '/') {
    const token = sessionStorage.getItem('token')
    if (!token || token.trim() === '' || token === 'null' || token === 'undefined') {
      next('/login')
      return
    }
  }

  next()
})

export default router
