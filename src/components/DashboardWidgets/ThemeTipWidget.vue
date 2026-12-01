<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>主题推荐</span>
        <span class="head-extra">一键套用整套方案</span>
      </div>
    </template>
    <div class="current">
      <span class="current-label">当前方案</span>
      <strong>{{ settings.activeScheme ? settings.activeScheme.name : '自定义组合' }}</strong>
      <span class="current-summary">{{ settings.summary }}</span>
    </div>
    <div class="recommend-list">
      <button
        v-for="s in recommendations"
        :key="s.id"
        type="button"
        class="recommend-item"
        @click="settings.applyScheme(s.id)"
      >
        <el-icon><component :is="icon(s.icon)" /></el-icon>
        <span class="rec-name">{{ s.name }}</span>
        <span class="rec-desc">{{ s.desc }}</span>
      </button>
    </div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import * as icons from '@element-plus/icons-vue'
import { useSettingsStore } from '@/store/modules/settings'
import { SCHEMES } from '@/config/framework'

const settings = useSettingsStore()
const recommendations = computed(() => SCHEMES.filter((s) => s.id !== settings.config.schemeId).slice(0, 3))

function icon(name) {
  const key = String(name || 'Menu').charAt(0).toUpperCase() + String(name || 'Menu').slice(1)
  return icons[key] || icons.Menu
}
</script>

<style scoped>
.card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.head-extra { font-size: calc(10.5px * var(--ui-font-scale)); font-weight: 400; color: var(--retire-text-3); }
.current { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; padding: 10px 12px; margin-bottom: 12px; border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale)); background: var(--retire-surface-2); }
.current-label { font-size: calc(11px * var(--ui-font-scale)); color: var(--retire-text-3); }
.current strong { font-size: calc(13px * var(--ui-font-scale)); color: var(--retire-primary-dark); }
.current-summary { font-size: calc(11px * var(--ui-font-scale)); color: var(--retire-text-2); }
.recommend-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; }
.recommend-item {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 10px; text-align: left; cursor: pointer;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  color: var(--retire-primary);
}
.recommend-item:hover { border-color: var(--retire-hover-edge); background: var(--retire-surface-2); }
.rec-name { font-size: calc(12px * var(--ui-font-scale)); font-weight: 600; color: var(--retire-text-1); }
.rec-desc { width: 100%; font-size: calc(10.5px * var(--ui-font-scale)); color: var(--retire-text-3); line-height: 1.5; }
</style>
