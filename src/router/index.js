import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/auth'
import { hasPerm, hasRole } from '@/utils/permission'
import { useUserStore, usePermissionStore, useSettingsStore, useTagsViewStore } from '@/store'

export const constantRoutes = [
  {
    path: '/login',
    component: () => import('@/views/login.vue'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/error/404.vue'),
    hidden: true
  },
  {
    path: '/403',
    component: () => import('@/views/error/403.vue'),
    hidden: true
  },
  {
    path: '/500',
    component: () => import('@/views/error/500.vue'),
    hidden: true
  },
  {
    path: '/offline',
    component: () => import('@/views/error/offline.vue'),
    hidden: true
  },
  {
    path: '/',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: constantRoutes,
  scrollBehavior: () => ({ top: 0 })
})

const whiteList = ['/login', '/404', '/403', '/500', '/offline']

router.beforeEach(async (to, from, next) => {
  const token = getToken()
  if (!token) {
    if (whiteList.includes(to.path)) {
      next()
    } else {
      next('/login')
    }
    return
  }
  if (to.path === '/login') {
    next('/')
    return
  }
  const permissionStore = usePermissionStore()
  if (permissionStore.routes.length === 0) {
    try {
      const userStore = useUserStore()
      await userStore.getInfo()
      const accessRoutes = await permissionStore.generateRoutes()
      accessRoutes.forEach(r => router.addRoute(r))
      useTagsViewStore().restore()
      next({ ...to, replace: true })
    } catch (e) {
      /* 登录态已失效：清干净令牌与权限缓存，整页回登录页，
         避免旧角色的动态路由残留在路由表里被下一个账号继承 */
      localStorage.removeItem('frame-token')
      localStorage.removeItem('frame-permissions')
      localStorage.removeItem('frame-roles')
      permissionStore.routes = []
      permissionStore.addRoutes = []
      window.location.replace((import.meta.env.BASE_URL || '/') + 'login')
    }
    return
  }
  /* 路由级权限：meta.roles / meta.permissions 不满足则去 403，
     不满足时不能 next()（会白屏渲染无权限页面） */
  if (to.meta?.roles && to.meta.roles.length && !hasRole(to.meta.roles)) {
    next('/403')
    return
  }
  if (to.meta?.permissions && to.meta.permissions.length && !hasPerm(to.meta.permissions)) {
    next('/403')
    return
  }
  next()
})

/** 记录最近访问，供工作台「最近访问」模块使用；失败不能影响路由 */
router.afterEach((to) => {
  if (to.path === '/login' || !to.meta || !to.meta.title) return
  try {
    useSettingsStore().trackRoute(to.path, to.meta.title)
    useTagsViewStore().addView(to)
  } catch (e) {
    /* 配置存储不可用时静默跳过 */
  }
})

export default router
