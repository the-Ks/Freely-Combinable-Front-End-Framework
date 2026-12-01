<template>
  <aside class="rail">
    <div class="rail-logo">
      <img src="/logo.svg" alt="Logo" />
    </div>

    <nav class="rail-list" aria-label="快捷导航">
      <el-tooltip v-for="item in items" :key="item.path" :content="item.title" placement="right">
        <button
          type="button"
          class="rail-item"
          :class="{ active: isActive(item.path) }"
          :aria-label="item.title"
          @click="go(item.path)"
        >
          <el-icon><component :is="icon(item.icon)" /></el-icon>
        </button>
      </el-tooltip>
    </nav>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as icons from '@element-plus/icons-vue'
import { usePermissionStore } from '@/store'

const route = useRoute()
const router = useRouter()
const permissionStore = usePermissionStore()

function join(parent, child) {
  return (parent === '/' ? '' : parent) + '/' + child
}

/** 把后端下发的菜单压平成叶子项：导轨里只放能真正打开的页面 */
const items = computed(() => {
  const out = []
  ;(permissionStore.routes || []).forEach((r) => {
    if (r.hidden) return
    if (r.children && r.children.length) {
      r.children.forEach((c) => {
        if (c.hidden) return
        out.push({
          path: join(r.path, c.path),
          title: c.meta?.title || r.meta?.title || '页面',
          icon: c.meta?.icon || r.meta?.icon
        })
      })
    } else {
      out.push({ path: r.path, title: r.meta?.title || '页面', icon: r.meta?.icon })
    }
  })
  return out
})

function icon(name) {
  const key = String(name || 'Menu').charAt(0).toUpperCase() + String(name || 'Menu').slice(1)
  return icons[key] || icons.Menu
}

function isActive(path) {
  return route.path === path || (path !== '/' && route.path.startsWith(path + '/'))
}

function go(path) {
  router.push(path)
}
</script>

<style scoped>
.rail {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 0;
  overflow-y: auto;
  background: var(--retire-surface);
  border-right: 1px solid var(--retire-border);
}
.rail-logo {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.rail-logo img { width: 32px; height: 32px; display: block; }
.rail-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  align-items: center;
}
.rail-item {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: transparent;
  color: var(--retire-text-2);
  cursor: pointer;
  transition: background-color .18s var(--retire-ease), color .18s var(--retire-ease);
}
.rail-item .el-icon { font-size: 18px; }
.rail-item:hover {
  color: var(--retire-primary-dark);
  background: var(--retire-primary-light);
}
.rail-item.active {
  color: var(--retire-primary-dark);
  background: var(--retire-primary-light);
  box-shadow: inset 3px 0 0 var(--retire-primary);
}
.rail-item:focus-visible { outline: 2px solid var(--retire-primary); outline-offset: 1px; }
</style>
