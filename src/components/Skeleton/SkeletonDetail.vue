<template>
  <div class="sk-detail" aria-hidden="true">
    <div class="sk-line" style="width: 42%; height: 22px" />
    <div class="sk-line" style="width: 78%; height: 13px; margin-top: 10px" />
    <div class="sk-grid">
      <div v-for="i in 4" :key="i" class="sk-item">
        <span class="sk-block sk-label" />
        <span class="sk-block sk-value" />
      </div>
    </div>
    <div class="sk-tabs">
      <span v-for="i in 3" :key="i" class="sk-tab" :class="{ on: i === 1 }" />
    </div>
    <div v-for="r in 4" :key="r" class="sk-line" style="height: 13px; margin-top: 14px" :style="{ width: r === 4 ? '62%' : '100%' }" />
  </div>
</template>

<script setup>
defineOptions({ name: 'SkeletonDetail' })
</script>

<style scoped>
.sk-line {
  border-radius: 4px;
  background: var(--retire-skeleton-base);
}
.sk-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 18px;
}
.sk-item {
  padding: 12px 14px;
  border: 1px solid var(--retire-border);
  border-radius: var(--retire-radius, 10px);
  background: var(--retire-surface);
}
.sk-label {
  display: block;
  height: 11px;
  width: 56px;
  margin-bottom: 9px;
}
.sk-value {
  display: block;
  height: 14px;
  width: 82%;
}
.sk-tabs {
  display: flex;
  gap: 22px;
  margin-top: 20px;
  border-bottom: 1px solid var(--retire-border);
  padding-bottom: 0;
}
.sk-tab {
  height: 40px;
  width: 64px;
  border-radius: 6px 6px 0 0;
  background: transparent;
}
.sk-tab.on {
  background: var(--retire-skeleton-base);
  margin-bottom: -1px;
}
</style>
