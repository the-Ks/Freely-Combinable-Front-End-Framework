<template>
  <div class="sidebar">
    <div class="logo">
      <span class="logo-text">企业信息平台</span>
    </div>
    <el-menu
      :default-active="activeMenu"
      :unique-opened="false"
      router
      collapse-transition
    >
      <template v-for="route in permissionRoutes" :key="route.path">
        <!-- 只有一级 -->
        <el-menu-item v-if="hasOneChild(route)" :index="resolvePath(route)">
          <el-icon><component :is="icon(route)" /></el-icon>
          <template #title>{{ title(route) }}</template>
        </el-menu-item>
        <!-- 多级 -->
        <el-sub-menu v-else :index="route.path">
          <template #title>
            <el-icon><component :is="icon(route)" /></el-icon>
            <span>{{ route.meta?.title }}</span>
          </template>
          <el-menu-item v-for="child in route.children" :key="child.path" :index="join(route.path, child.path)">
            <el-icon><component :is="icon(child)" /></el-icon>
            <template #title>{{ child.meta?.title }}</template>
          </el-menu-item>
        </el-sub-menu>
      </template>
    </el-menu>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePermissionStore } from '@/store'
import * as icons from '@element-plus/icons-vue'

const route = useRoute()
const permissionStore = usePermissionStore()

const permissionRoutes = computed(() => (permissionStore.routes || []).filter(r => !r.hidden))
const activeMenu = computed(() => route.path)

function hasOneChild(r) {
  return !r.children || r.children.length <= 1
}
function icon(r) {
  const name = r.meta?.icon || 'Menu'
  const key = name.charAt(0).toUpperCase() + name.slice(1)
  return icons[key] || icons.Menu
}
function title(r) {
  return (r.children && r.children[0]?.meta?.title) || r.meta?.title
}
function resolvePath(r) {
  return r.path
}
function join(parent, child) {
  return (parent === '/' ? '' : parent) + '/' + child
}
</script>

<style scoped>
/* 侧栏底色 / 字色 / 选中色全部由当前风格给（原版=深红，深蓝=藏蓝，浅色系=各自深色调） */
.sidebar {
  height: 100%;
  background: var(--retire-sidebar-bg);
}
.logo {
  height: 50px; line-height: 50px; text-align: center;
  background: var(--retire-sidebar-logo-bg);
  border-bottom: 1px solid rgba(255, 255, 255, .07);
}
.logo-text { color: #fff; font-size: calc(15px * var(--ui-font-scale)); font-weight: 600; letter-spacing: 1px; }

:deep(.el-menu) {
  --el-menu-bg-color: transparent;
  --el-menu-text-color: var(--retire-sidebar-text);
  --el-menu-active-color: var(--retire-sidebar-active);
  --el-menu-hover-bg-color: rgba(255, 255, 255, .07);
  background: transparent;
  border-right: none;
  padding: 6px 0;
}
:deep(.el-menu-item), :deep(.el-sub-menu__title) {
  position: relative;
  height: 44px; line-height: 44px;
  margin: 2px 8px; border-radius: 8px;
  transition: background .18s, color .18s;
}
:deep(.el-menu-item:hover), :deep(.el-sub-menu__title:hover) { color: #fff; }
:deep(.el-menu-item.is-active) {
  background: var(--retire-sidebar-active-bg);
  color: var(--retire-sidebar-active);
  font-weight: 500;
}
/* 左侧指示条用同一枚选中色，克制但看得见 */
:deep(.el-menu-item.is-active::before) {
  content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 18px; border-radius: 0 3px 3px 0;
  background: var(--retire-sidebar-active);
}
:deep(.el-menu .el-menu) { background: transparent; }
:deep(.el-sub-menu.is-opened > .el-sub-menu__title) { color: #fff; }
</style>
