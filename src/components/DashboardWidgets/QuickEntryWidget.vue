<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>快捷入口</span>
        <span class="head-extra">来自菜单</span>
      </div>
    </template>

    <div v-if="items.length" class="quick-grid">
      <button v-for="item in items" :key="item.path" type="button" class="quick-item" @click="go(item.path)">
        <span class="quick-icon"><el-icon><component :is="icon(item.icon)" /></el-icon></span>
        <span class="quick-name">{{ item.title }}</span>
      </button>
    </div>
    <el-empty v-else description="暂无菜单，登录后可自动生成" :image-size="60" />
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import * as icons from '@element-plus/icons-vue'
import { usePermissionStore } from '@/store'

const router = useRouter()
const permissionStore = usePermissionStore()

function join(parent, child) {
  return (parent === '/' ? '' : parent) + '/' + child
}

const items = computed(() => {
  const out = []
  ;(permissionStore.routes || []).forEach((r) => {
    if (r.hidden) return
    if (r.children && r.children.length) {
      r.children.forEach((c) => {
        if (c.hidden) return
        out.push({
          path: join(r.path, c.path),
          title: c.meta?.title || '页面',
          icon: c.meta?.icon || r.meta?.icon
        })
      })
    } else {
      out.push({ path: r.path, title: r.meta?.title || '页面', icon: r.meta?.icon })
    }
  })
  return out.slice(0, 6)
})

function icon(name) {
  const key = String(name || 'Menu').charAt(0).toUpperCase() + String(name || 'Menu').slice(1)
  return icons[key] || icons.Menu
}
function go(path) {
  router.push(path)
}
</script>

<style scoped>
.card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.head-extra { font-size: calc(10.5px * var(--ui-font-scale)); font-weight: 400; color: var(--retire-text-3); }
.quick-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); gap: 10px; }
.quick-item {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 14px 6px; cursor: pointer;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  transition: border-color .18s var(--retire-ease), transform .18s var(--retire-ease), box-shadow .18s var(--retire-ease);
}
.quick-item:hover { border-color: var(--retire-hover-edge); transform: translateY(-2px); box-shadow: var(--retire-shadow-sm); }
.quick-icon {
  width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;
  border-radius: var(--retire-icon-radius-sm);
  background-image: linear-gradient(135deg, var(--retire-tone-1), var(--retire-tone-1-deep));
  color: var(--retire-tone-1-fg);
  box-shadow: var(--retire-icon-shadow);
  font-size: 17px;
}
.quick-name { font-size: calc(12px * var(--ui-font-scale)); color: var(--retire-text-1); }
</style>
