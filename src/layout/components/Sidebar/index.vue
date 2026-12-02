<template>
  <div class="sidebar" :class="`theme-${settings.config.sidebarTheme}`">
    <div v-if="showBrand" class="logo">
      <span class="logo-text">企业信息平台</span>
    </div>
    <el-menu :default-active="activeMenu" :unique-opened="settings.config.menuAccordion" router collapse-transition>
      <!-- 混合导航：只列当前一级模块下的子菜单 -->
      <template v-if="childItems">
        <el-menu-item v-for="item in childItems" :key="item.path" :index="item.path">
          <el-icon v-if="settings.config.showMenuIcon"><component :is="icon(item)" /></el-icon>
          <template #title>{{ item.meta?.title }}</template>
        </el-menu-item>
      </template>

      <template v-else>
        <template v-for="route in permissionRoutes" :key="route.path">
          <!-- 只有一级 -->
          <el-menu-item v-if="hasOneChild(route)" :index="resolvePath(route)">
            <el-icon v-if="settings.config.showMenuIcon"><component :is="icon(route)" /></el-icon>
            <template #title>{{ title(route) }}</template>
          </el-menu-item>
          <!-- 多级 -->
          <el-sub-menu v-else :index="route.path">
            <template #title>
              <el-icon v-if="settings.config.showMenuIcon"><component :is="icon(route)" /></el-icon>
              <span>{{ route.meta?.title }}</span>
            </template>
            <el-menu-item v-for="child in route.children" :key="child.path" :index="join(route.path, child.path)">
              <el-icon v-if="settings.config.showMenuIcon"><component :is="icon(child)" /></el-icon>
              <template #title>{{ child.meta?.title }}</template>
            </el-menu-item>
          </el-sub-menu>
        </template>
      </template>
    </el-menu>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePermissionStore, useSettingsStore } from '@/store'
import * as icons from '@element-plus/icons-vue'

const props = defineProps({
  /** 混合导航：只渲染该一级模块下的子菜单，留空则渲染整棵树 */
  filterRoot: { type: String, default: '' }
})

const route = useRoute()
const permissionStore = usePermissionStore()
const settings = useSettingsStore()

const permissionRoutes = computed(() => (permissionStore.routes || []).filter((r) => !r.hidden))
const activeMenu = computed(() => route.path)
/** 侧栏品牌块只在「经典侧栏」显示：顶栏已带品牌的壳层不重复 */
const showBrand = computed(() => settings.config.showLogo && settings.config.layout === 'sidebar')

const childItems = computed(() => {
  if (!props.filterRoot) return null
  const root = permissionRoutes.value.find((r) => r.path === props.filterRoot)
  if (!root) return []
  if (!root.children || root.children.length <= 1) return [{ path: root.path, meta: root.meta }]
  return root.children.map((c) => ({ path: join(root.path, c.path), meta: c.meta }))
})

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
/* 深色底（默认）：底色 / 字色 / 选中色全部由当前风格给 */
.sidebar {
  height: 100%;
  background: var(--retire-sidebar-bg);
}
.sidebar.theme-light {
  background: var(--retire-surface);
  border-right: 1px solid var(--retire-border);
}
.logo {
  height: 50px;
  line-height: 50px;
  text-align: center;
  background: var(--retire-sidebar-logo-bg);
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}
.theme-light .logo {
  background: var(--retire-surface-2);
  border-bottom-color: var(--retire-border);
}
.logo-text {
  color: #fff;
  font-size: calc(15px * var(--ui-font-scale));
  font-weight: 600;
  letter-spacing: 1px;
}
.theme-light .logo-text {
  color: var(--retire-text-1);
}

:deep(.el-menu) {
  --el-menu-bg-color: transparent;
  --el-menu-text-color: var(--retire-sidebar-text);
  --el-menu-active-color: var(--retire-sidebar-active);
  --el-menu-hover-bg-color: rgba(255, 255, 255, 0.07);
  background: transparent;
  border-right: none;
  padding: 6px 0;
}
:deep(.el-menu-item),
:deep(.el-sub-menu__title) {
  position: relative;
  height: 44px;
  line-height: 44px;
  margin: 2px 8px;
  border-radius: 8px;
  transition:
    background 0.18s,
    color 0.18s;
}
:deep(.el-menu-item:hover),
:deep(.el-sub-menu__title:hover) {
  color: #fff;
}
:deep(.el-menu-item.is-active) {
  background: var(--retire-sidebar-active-bg);
  color: var(--retire-sidebar-active);
  font-weight: 500;
}
/* 左侧指示条用同一枚选中色，克制但看得见 */
:deep(.el-menu-item.is-active::before) {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 18px;
  border-radius: 0 3px 3px 0;
  background: var(--retire-sidebar-active);
}
:deep(.el-menu .el-menu) {
  background: transparent;
}
:deep(.el-sub-menu.is-opened > .el-sub-menu__title) {
  color: #fff;
}

/* 浅色底：与顶栏同色系，选中用主题浅底 */
.theme-light :deep(.el-menu) {
  --el-menu-text-color: var(--retire-text-2);
  --el-menu-active-color: var(--retire-primary-dark);
  --el-menu-hover-bg-color: var(--retire-hover-bg);
}
.theme-light :deep(.el-menu-item:hover),
.theme-light :deep(.el-sub-menu__title:hover),
.theme-light :deep(.el-sub-menu.is-opened > .el-sub-menu__title) {
  color: var(--retire-primary-dark);
}
.theme-light :deep(.el-menu-item.is-active) {
  background: var(--retire-primary-light);
  color: var(--retire-primary-dark);
}
.theme-light :deep(.el-menu-item.is-active::before) {
  background: var(--retire-primary);
}
</style>
