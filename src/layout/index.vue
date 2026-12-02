<template>
  <div class="app-wrapper" :class="`layout-${layout}`">
    <!-- 顶部导航：LOGO + 菜单都在顶栏，页面宽度最大化（框架默认） -->
    <template v-if="layout === 'top'">
      <Navbar variant="full" />
      <TagsView v-if="settings.config.tagsView" />
      <div class="main-container">
        <AppMain />
      </div>
    </template>

    <!-- 经典侧栏：左侧树状菜单，顶栏只留面包屑与用户 -->
    <template v-else-if="layout === 'sidebar'">
      <div class="body-row">
        <aside class="side-col" :class="{ collapsed: settings.config.sidebarCollapsed }">
          <SidebarRail v-if="settings.config.sidebarCollapsed" />
          <Sidebar v-else />
        </aside>
        <div class="main-col">
          <Navbar variant="simple" />
          <TagsView v-if="settings.config.tagsView" />
          <div class="main-container">
            <AppMain />
          </div>
        </div>
      </div>
    </template>

    <!-- 图标导轨：固定 64px，悬停显示名称 -->
    <template v-else-if="layout === 'rail'">
      <div class="body-row">
        <aside class="rail-col">
          <SidebarRail />
        </aside>
        <div class="main-col">
          <Navbar variant="simple" />
          <TagsView v-if="settings.config.tagsView" />
          <div class="main-container">
            <AppMain />
          </div>
        </div>
      </div>
    </template>

    <!-- 一级顶栏 + 二级侧栏：顶栏选模块，侧栏只列该模块的子菜单 -->
    <template v-else-if="layout === 'mix'">
      <Navbar variant="full" mix-mode :active-root="mixRoot" @mix-root="(p) => (mixRoot = p)" />
      <TagsView v-if="settings.config.tagsView" />
      <div class="body-row">
        <aside class="side-col" :class="{ collapsed: settings.config.sidebarCollapsed }">
          <SidebarRail v-if="settings.config.sidebarCollapsed" />
          <Sidebar v-else :filter-root="mixRoot" />
        </aside>
        <div class="main-container">
          <AppMain />
        </div>
      </div>
    </template>

    <!-- 居中容器 / 悬浮壳层：顶栏通栏，内容按宽度档位居中 -->
    <template v-else-if="layout === 'boxed' || layout === 'float'">
      <Navbar variant="full" />
      <TagsView v-if="settings.config.tagsView" />
      <div class="main-container">
        <AppMain />
      </div>
    </template>

    <!-- 沉浸内容：收起全部框架，只留内容 -->
    <template v-else-if="layout === 'focus'">
      <div class="main-container">
        <AppMain />
      </div>
      <button class="focus-exit" type="button" @click="settings.setLayout('top')">
        <el-icon><Close /></el-icon> 退出沉浸
      </button>
    </template>

    <!-- 顶栏 + 侧栏：品牌在顶栏，菜单在侧栏，适合大型系统 -->
    <template v-else>
      <Navbar variant="full" />
      <TagsView v-if="settings.config.tagsView" />
      <div class="body-row">
        <aside class="side-col" :class="{ collapsed: settings.config.sidebarCollapsed }">
          <SidebarRail v-if="settings.config.sidebarCollapsed" />
          <Sidebar v-else />
        </aside>
        <div class="main-container">
          <AppMain />
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Close } from '@element-plus/icons-vue'
import { useSettingsStore, usePermissionStore } from '@/store'
import Navbar from './components/Navbar.vue'
import TagsView from './components/TagsView.vue'
import AppMain from './components/AppMain.vue'
import Sidebar from './components/Sidebar/index.vue'
import SidebarRail from './components/SidebarRail.vue'

const settings = useSettingsStore()
const permissionStore = usePermissionStore()
const route = useRoute()
const layout = computed(() => settings.config.layout)

/** 混合导航：顶栏当前选中的一级模块，决定侧栏展示哪一组子菜单 */
const mixRoot = ref('')
function syncMixRoot(path) {
  const roots = permissionStore.routes || []
  const hit = roots.find((r) => path === r.path || path.startsWith(`${r.path}/`))
  mixRoot.value = hit ? hit.path : (roots[0] && roots[0].path) || ''
}
watch(
  () => route.path,
  (p) => syncMixRoot(p),
  { immediate: true }
)
</script>

<style scoped>
.app-wrapper {
  display: flex;
  height: 100vh;
  width: 100%;
  background: var(--retire-bg);
  overflow: hidden;
}
.app-wrapper.layout-top,
.app-wrapper.layout-hybrid,
.app-wrapper.layout-mix,
.app-wrapper.layout-boxed,
.app-wrapper.layout-float,
.app-wrapper.layout-focus {
  flex-direction: column;
}
.app-wrapper.layout-sidebar,
.app-wrapper.layout-rail {
  flex-direction: row;
}

.body-row {
  flex: 1;
  min-height: 0;
  display: flex;
}
.side-col {
  width: var(--fw-sidebar-w, 220px);
  flex-shrink: 0;
  transition: width 0.2s var(--retire-ease);
  overflow: hidden;
}
.side-col.collapsed {
  width: 64px;
}
.rail-col {
  width: 64px;
  flex-shrink: 0;
}
.main-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.main-container {
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: var(--fw-content-max, var(--fw-content-default, none));
  margin-inline: auto;
  padding: var(--fw-content-pad, 0);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 居中容器：内容默认 1280，超宽屏两侧留白 */
.app-wrapper.layout-boxed {
  --fw-content-default: 1280px;
}
/* 悬浮壳层：顶栏变成浮起来的卡片，内容四周留白 */
.app-wrapper.layout-float {
  --fw-content-default: 1440px;
  padding: 12px;
  gap: 10px;
}
.layout-float :deep(.navbar) {
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  box-shadow:
    0 10px 28px rgb(0 0 0 / 10%),
    0 1px 0 rgb(255 255 255 / 40%) inset;
  overflow: hidden;
}
.layout-float :deep(.tags-view) {
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
}

/* 沉浸模式：没有顶栏可依赖，靠一个浮动按钮退出 */
.app-wrapper.layout-focus {
  background: var(--retire-bg);
}
.focus-exit {
  position: fixed;
  bottom: 18px;
  right: 18px;
  z-index: 900;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--retire-border);
  border-radius: 999px;
  background: var(--retire-surface);
  color: var(--retire-text-2);
  font-size: calc(12px * var(--ui-font-scale));
  box-shadow: var(--retire-shadow-sm);
  cursor: pointer;
}
.focus-exit:hover {
  color: var(--retire-primary-dark);
  border-color: var(--retire-primary);
}
</style>
