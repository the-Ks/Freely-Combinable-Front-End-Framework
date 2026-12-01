<template>
  <section class="welcome-widget">
    <div class="welcome-title">上午好，欢迎回到K科技信息管理平台</div>
    <div class="welcome-sub">
      今天有 2 条待办等待处理，3 条未读消息。点击右上角齿轮可随时调节平台外观。
    </div>
    <div class="welcome-tags">
      <span v-for="tag in tags" :key="tag" class="welcome-tag">{{ tag }}</span>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useSettingsStore } from '@/store/modules/settings'

const settings = useSettingsStore()
const tags = computed(() => {
  const parts = settings.summary.split(' · ')
  const scheme = settings.activeScheme ? settings.activeScheme.name : '自定义方案'
  return [scheme, ...parts.slice(0, 3), `${settings.enabledModules.length} 个模块`]
})
</script>

<style scoped>
.welcome-widget {
  position: relative;
  overflow: hidden;
  padding: 26px 30px;
  border-radius: calc((var(--retire-panel-radius) + 4px) * var(--ui-radius-scale));
  background: var(--retire-hero-bg);
  border: 1px solid var(--retire-hero-border);
  box-shadow: var(--retire-hero-shadow);
  color: var(--retire-hero-text);
}
.welcome-title { font-family: var(--retire-font-title); letter-spacing: var(--retire-title-ls); font-size: calc(24px * var(--ui-font-scale)); font-weight: 700; }
.welcome-sub { margin-top: 8px; font-size: calc(13px * var(--ui-font-scale)); color: var(--retire-hero-sub); }
.welcome-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.welcome-tag {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--retire-hero-tag-bg);
  border: 1px solid var(--retire-hero-line);
  color: var(--retire-hero-tag-fg);
  font-size: calc(11px * var(--ui-font-scale));
}
@media (max-width: 700px) {
  .welcome-widget { padding: 20px; }
  .welcome-title { font-size: calc(20px * var(--ui-font-scale)); }
}
</style>
