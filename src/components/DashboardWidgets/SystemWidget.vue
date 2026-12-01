<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>系统信息</span>
        <span class="head-extra">当前运行环境</span>
      </div>
    </template>
    <dl class="info-list">
      <div v-for="row in rows" :key="row.label" class="info-row">
        <dt>{{ row.label }}</dt>
        <dd>{{ row.value }}</dd>
      </div>
    </dl>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useSettingsStore } from '@/store/modules/settings'

const settings = useSettingsStore()

/** 运行环境信息：只读展示，浏览器与分辨率取当前真实值 */
const browser = (() => {
  const ua = navigator.userAgent
  if (ua.includes('Edg/')) return 'Edge'
  if (ua.includes('Chrome/')) return 'Chrome'
  if (ua.includes('Firefox/')) return 'Firefox'
  if (ua.includes('Safari/')) return 'Safari'
  return '浏览器'
})()

const rows = computed(() => [
  { label: '平台名称', value: 'K科技信息管理平台' },
  { label: '运行环境', value: import.meta.env.MODE === 'production' ? '生产环境' : '演示环境' },
  { label: '浏览器', value: browser },
  { label: '分辨率', value: `${window.screen.width} × ${window.screen.height}` },
  { label: '时区', value: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Shanghai' },
  { label: '当前方案', value: settings.activeScheme ? settings.activeScheme.name : '自定义组合' }
])
</script>

<style scoped>
.card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.head-extra { font-size: calc(10.5px * var(--ui-font-scale)); font-weight: 400; color: var(--retire-text-3); }
.info-list { margin: 0; }
.info-row { display: flex; gap: 12px; padding: 7px 0; border-bottom: 1px dashed var(--retire-border); }
.info-row:last-child { border-bottom: 0; }
.info-row dt { width: 76px; flex-shrink: 0; font-size: calc(11.5px * var(--ui-font-scale)); color: var(--retire-text-3); }
.info-row dd { margin: 0; font-size: calc(12px * var(--ui-font-scale)); color: var(--retire-text-1); }
</style>
