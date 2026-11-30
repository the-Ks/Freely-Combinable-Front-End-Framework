import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/auth'
import { useUserStore, usePermissionStore } from '@/store'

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
    path: '/',
    redirect: '/dashboard'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: constantRoutes,
  scrollBehavior: () => ({ top: 0 })
})

const whiteList = ['/login', '/404']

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
      next({ ...to, replace: true })
    } catch (e) {
      /* 登录态已失效：清干净令牌与权限缓存，整页回登录页，
         避免旧角色的动态路由残留在路由表里被下一个账号继承 */
      localStorage.removeItem('frame-token')
      localStorage.removeItem('frame-permissions')
      permissionStore.routes = []
      permissionStore.addRoutes = []
      window.location.replace((import.meta.env.BASE_URL || '/') + 'login')
    }
    return
  }
  next()
})

export default router
