import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@views/Login.vue'),
    meta: { requiresAuth: false, layout: 'auth' }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/dashboard'
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@views/Dashboard.vue'),
        meta: { title: 'Dashboard', icon: 'LayoutDashboard' }
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@views/Users.vue'),
        meta: { title: 'Users', icon: 'Users', roles: ['admin'] }
      },
      {
        path: 'analytics',
        name: 'Analytics',
        component: () => import('@views/Analytics.vue'),
        meta: { title: 'Analytics', icon: 'TrendingUp' }
      },
      // ✅ NEW: Reports route added
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('@views/Reports.vue'),
        meta: { title: 'Reports', icon: 'BarChart3' }
      },
      // ✅ NEW: Messages route added
      {
        path: 'messages',
        name: 'Messages',
        component: () => import('@views/Messages.vue'),
        meta: { title: 'Messages', icon: 'Mail' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@views/Settings.vue'),
        meta: { title: 'Settings', icon: 'Settings' }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@views/Profile.vue'),
        meta: { title: 'Profile', icon: 'User' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// Global navigation guard
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  if (!authStore.initialized) {
    await authStore.initAuth()
  }

  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiresRole = to.meta.roles

  if (requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (requiresRole && !requiresRole.includes(authStore.userData?.role)) {
    next({ name: 'Dashboard' })
  } else if (to.name === 'Login' && authStore.isAuthenticated) {
    const redirectPath = to.query.redirect || '/dashboard'
    next(redirectPath)
  } else {
    document.title = `${to.meta.title || 'Admin'} | Premium Dashboard`
    next()
  }
})

export default router