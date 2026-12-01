<template>
  <div class="sk-table" aria-hidden="true">
    <div class="sk-head">
      <span v-for="i in 6" :key="'h' + i" class="sk-block sk-head-cell" :style="{ width: headWidths[i - 1] }" />
    </div>
    <div v-for="r in 6" :key="r" class="sk-row">
      <span class="sk-block" style="width: 44px; height: 14px" />
      <span v-for="i in 5" :key="i" class="sk-block" :style="{ width: bodyWidths[i - 1], height: '13px' }" />
    </div>
  </div>
</template>

<script setup>
defineOptions({ name: 'SkeletonTable' })

// 与 list.vue 表格列宽保持一致，占位才不会跳版
const headWidths = ['112px', '160px', '110px', '102px', '104px', '152px']
const bodyWidths = ['100%', '92%', '86px', '64px', '72px']
</script>

<style scoped>
.sk-table {
  padding: 2px 0;
}
.sk-head {
  display: flex;
  gap: 12px;
  padding: 9px 12px;
  border-bottom: 1px solid var(--retire-border);
  border-radius: 6px;
  background: var(--retire-skeleton-base);
}
.sk-row {
  display: flex;
  gap: 12px;
  padding: 11px 12px;
}
.sk-row:nth-child(odd) {
  background: var(--retire-surface-2);
}
.sk-block {
  border-radius: 4px;
  background: var(--retire-skeleton-base);
  display: block;
}
.sk-head-cell {
  height: 14px;
}
</style>
