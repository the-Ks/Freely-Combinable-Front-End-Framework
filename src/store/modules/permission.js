import { defineStore } from 'pinia'
import { getRouters } from '@/api/login'
import Layout from '@/layout/index.vue'
import ParentView from '@/layout/components/ParentView.vue'

// 使用相对路径声明，避免 Windows 下 glob 生成绝对路径导致构建失败
const modules = import.meta.glob('../../views/**/*.vue')
const VIEW_KEYS = Object.keys(modules)

/** 后端返回的组件路径（如 retire/person/index）映射到本地视图组件 */
function loadView(component) {
  if (!component || component === 'Layout') return ParentView
  const rel = String(component).replace(/\\/g, '/').replace(/^\/+/, '').replace(/^views\//, '').replace(/\.vue$/, '')
  const suffix = '/views/' + rel + '.vue'
  const key = VIEW_KEYS.find(k => k.replace(/\\/g, '/').endsWith(suffix))
  return key ? modules[key] : ParentView
}

function buildRoutes(list) {
  const routes = []
  ;(list || []).forEach(item => {
    const isLeaf = !item.children || item.children.length === 0
    if (isLeaf) {
      routes.push({
        path: '/' + item.path,
        component: Layout,
        name: item.name,
        meta: item.meta,
        hidden: item.hidden,
        children: [{
          path: '',
          name: item.name + 'Page',
          component: loadView(item.component),
          meta: item.meta
        }]
      })
    } else {
      routes.push({
        path: '/' + item.path,
        component: Layout,
        name: item.name,
        meta: item.meta,
        redirect: 'noRedirect',
        alwaysShow: true,
        children: (item.children || []).map(c => ({
          path: c.path,
          name: c.name,
          component: loadView(c.component),
          meta: c.meta
        }))
      })
    }
  })
  return routes
}

export const usePermissionStore = defineStore('permission', {
  state: () => ({
    routes: [],
    addRoutes: []
  }),
  actions: {
    async generateRoutes() {
      const res = await getRouters()
      const data = res.data || []
      const accessedRoutes = buildRoutes(data)
      accessedRoutes.push({ path: '/:pathMatch(.*)*', redirect: '/404', hidden: true })
      this.addRoutes = accessedRoutes
      this.routes = accessedRoutes
      return accessedRoutes
    }
  }
})
