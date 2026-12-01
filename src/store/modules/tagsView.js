import { defineStore } from 'pinia'

const STORAGE_KEY = 'frame-tags'

/** 固定标签：工作台不可关闭 */
const AFFIX_VIEW = { path: '/dashboard', title: '工作台', affix: true }

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .filter((v) => v && typeof v.path === 'string' && typeof v.title === 'string')
      .slice(0, 15)
  } catch (e) {
    return []
  }
}

export const useTagsViewStore = defineStore('tagsView', {
  state: () => ({
    visited: [AFFIX_VIEW],
    /** keep-alive 的 include 只认组件 name；缓存列表与 visited 一一对应 */
    cached: []
  }),

  actions: {
    /** 由 router.afterEach 调用：访问过的页面登记为标签 */
    addView(route) {
      if (!route?.meta?.title || route.meta.hidden) return
      if (route.path === '/login' || route.path.startsWith('/error')) return
      const exists = this.visited.find((v) => v.path === route.path)
      if (exists) return
      const view = {
        path: route.path,
        fullPath: route.fullPath,
        name: route.name || route.path,
        title: route.meta.title,
        affix: route.meta.affix === true,
        keepAlive: route.meta.keepAlive !== false
      }
      this.visited.push(view)
      if (view.keepAlive) this.cached.push(view.name)
      this.persist()
    },

    /** 当前激活的标签（按 path 匹配） */
    activeOf(route) {
      return this.visited.find((v) => v.path === route?.path) || null
    },

    /** 关闭一个标签：visited 与 cached 同步移除 */
    delView(view) {
      const idx = this.visited.findIndex((v) => v.path === view.path)
      if (idx < 0) return
      const [removed] = this.visited.splice(idx, 1)
      const cIdx = this.cached.indexOf(removed.name)
      if (cIdx >= 0) this.cached.splice(cIdx, 1)
      this.persist()
      return this.visited[idx] || this.visited[idx - 1] || AFFIX_VIEW
    },

    delOthers(keep) {
      this.visited = this.visited.filter((v) => v.affix || v.path === keep?.path)
      this.cached = this.visited.filter((v) => v.keepAlive).map((v) => v.name)
      this.persist()
    },

    delAll() {
      this.visited = [AFFIX_VIEW]
      this.cached = []
      this.persist()
      return AFFIX_VIEW
    },

    /** 关闭右侧：path 之后的全部关掉 */
    delRight(view) {
      const idx = this.visited.findIndex((v) => v.path === view.path)
      if (idx < 0) return
      const removed = this.visited.splice(idx + 1).filter((v) => !v.affix)
      removed.forEach((v) => {
        const cIdx = this.cached.indexOf(v.name)
        if (cIdx >= 0) this.cached.splice(cIdx, 1)
      })
      this.persist()
    },

    /** 刷新当前标签：调用方用 renderKey 重建组件即可，这里只清缓存 */
    refresh(view) {
      const cIdx = this.cached.indexOf(view.name)
      if (cIdx >= 0) this.cached.splice(cIdx, 1)
      this.persist()
    },

    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.visited))
      } catch (e) {
        /* 隐私模式等场景下写失败：标签不持久化，不影响使用 */
      }
    },

    /** 启动时恢复（登录后调用一次） */
    restore() {
      const saved = load()
      if (!saved.length) return
      // 固定标签与工作台去重
      this.visited = [AFFIX_VIEW, ...saved.filter((v) => v.path !== AFFIX_VIEW.path)]
      this.cached = this.visited.filter((v) => v.keepAlive).map((v) => v.name)
    }
  }
})
