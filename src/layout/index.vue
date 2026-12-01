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
import { computed } from 'vue'
import { useSettingsStore } from '@/store'
import Navbar from './components/Navbar.vue'
import TagsView from './components/TagsView.vue'
import AppMain from './components/AppMain.vue'
import Sidebar from './components/Sidebar/index.vue'
import SidebarRail from './components/SidebarRail.vue'

const settings = useSettingsStore()
const layout = computed(() => settings.config.layout)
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
.app-wrapper.layout-hybrid { flex-direction: column; }
.app-wrapper.layout-sidebar,
.app-wrapper.layout-rail { flex-direction: row; }

.body-row {
  flex: 1;
  min-height: 0;
  display: flex;
}
.side-col {
  width: 220px;
  flex-shrink: 0;
  transition: width .2s var(--retire-ease);
  overflow: hidden;
}
.side-col.collapsed { width: 64px; }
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
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
