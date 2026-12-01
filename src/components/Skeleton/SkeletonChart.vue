<template>
  <div class="sk-chart" aria-hidden="true">
    <div class="sk-blocks">
      <span v-for="i in 4" :key="i" class="sk-block sk-card" />
    </div>
    <div class="sk-chart-row">
      <div class="sk-chart-main">
        <div class="sk-legend">
          <span v-for="i in 3" :key="i" class="sk-dot" />
        </div>
        <div class="sk-plot">
          <span v-for="i in 6" :key="i" class="sk-bar" :style="{ height: barHeights[i - 1] }" />
        </div>
      </div>
      <div class="sk-chart-side">
        <div v-for="i in 4" :key="i" class="sk-line" :style="{ width: i === 4 ? '58%' : '100%' }" />
      </div>
    </div>
  </div>
</template>

<script setup>
defineOptions({ name: 'SkeletonChart' })

const barHeights = ['46%', '72%', '38%', '84%', '58%', '66%']
</script>

<style scoped>
.sk-blocks {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}
.sk-card {
  height: 64px;
  border-radius: var(--retire-radius, 10px);
}
.sk-chart-row {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: 12px;
}
.sk-chart-main,
.sk-chart-side {
  border: 1px solid var(--retire-border);
  border-radius: var(--retire-radius, 10px);
  background: var(--retire-surface);
  padding: 14px;
}
.sk-legend {
  display: flex;
  gap: 14px;
  margin-bottom: 12px;
}
.sk-dot {
  width: 34px;
  height: 8px;
  border-radius: 4px;
  background: var(--retire-skeleton-base);
}
.sk-plot {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  height: 160px;
}
.sk-bar {
  flex: 1;
  border-radius: 4px 4px 0 0;
  background: var(--retire-skeleton-base);
}
.sk-line {
  height: 12px;
  border-radius: 4px;
  background: var(--retire-skeleton-base);
  margin-bottom: 12px;
}
</style>
