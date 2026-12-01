<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>最近访问</span>
        <span class="head-extra">自动记录，最多 8 条</span>
      </div>
    </template>
    <div v-if="settings.config.recent.length" class="recent-list">
      <button
        v-for="item in settings.config.recent"
        :key="item.path"
        type="button"
        class="recent-item"
        @click="go(item.path)"
      >
        <el-icon><Clock /></el-icon>
        <span class="recent-title">{{ item.title }}</span>
        <span class="recent-path">{{ item.path }}</span>
      </button>
    </div>
    <el-empty v-else description="浏览页面后会自动出现在这里" :image-size="60" />
  </el-card>
</template>

<script setup>
import { Clock } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useSettingsStore } from '@/store/modules/settings'

const router = useRouter()
const settings = useSettingsStore()
function go(path) { router.push(path) }
</script>

<style scoped>
.card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.head-extra { font-size: calc(10.5px * var(--ui-font-scale)); font-weight: 400; color: var(--retire-text-3); }
.recent-list { display: flex; flex-direction: column; gap: 6px; }
.recent-item {
  display: flex; align-items: center; gap: 9px;
  width: 100%; padding: 8px 10px; text-align: left; cursor: pointer;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  color: var(--retire-text-2);
}
.recent-item:hover { border-color: var(--retire-hover-edge); background: var(--retire-surface-2); }
.recent-title { flex: 1; font-size: calc(12px * var(--ui-font-scale)); color: var(--retire-text-1); }
.recent-path { font-size: calc(10.5px * var(--ui-font-scale)); color: var(--retire-text-3); }
</style>
