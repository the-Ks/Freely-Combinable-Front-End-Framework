<template>
  <div class="sk-page" aria-hidden="true">
    <div class="sk-line" style="width: 38%; height: 22px" />
    <div class="sk-panel">
      <div class="sk-line" style="width: 60%; height: 13px" />
      <div class="sk-line" style="width: 88%; height: 13px; margin-top: 12px" />
      <div class="sk-line" style="width: 74%; height: 13px; margin-top: 12px" />
    </div>
    <div class="sk-panel">
      <div v-for="i in 4" :key="i" class="sk-line" :style="{ width: i === 4 ? '66%' : '100%' }" />
    </div>
  </div>
</template>

<script setup>
defineOptions({ name: 'SkeletonPage' })
</script>

<style scoped>
.sk-page {
  padding: 4px 0;
}
.sk-line {
  border-radius: 4px;
  background: var(--retire-skeleton-base);
}
.sk-panel {
  border: 1px solid var(--retire-border);
  border-radius: var(--retire-radius, 10px);
  background: var(--retire-surface);
  padding: 16px 18px;
  margin-top: 14px;
}
.sk-line + .sk-line {
  margin-top: 12px;
}
</style>
