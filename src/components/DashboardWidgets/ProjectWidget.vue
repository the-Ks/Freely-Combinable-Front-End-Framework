<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>项目进度</span>
        <span class="head-extra">3 个在建</span>
      </div>
    </template>

    <ul class="project-list">
      <li v-for="p in projects" :key="p.name" class="project-item">
        <div class="project-top">
          <div class="project-main">
            <div class="project-name">{{ p.name }}</div>
            <div class="project-owner">{{ p.owner }}</div>
          </div>
          <span class="project-percent">{{ p.percent }}%</span>
        </div>
        <el-progress :percentage="p.percent" :stroke-width="6" :show-text="false" :status="p.status" />
      </li>
    </ul>
  </el-card>
</template>

<script setup>
const projects = [
  { name: '人事档案数字化', owner: '人力资源部 · 王建国', percent: 72, status: undefined },
  { name: '考勤规则升级', owner: '行政办公 · 陈静', percent: 45, status: 'warning' },
  { name: '数据看板二期', owner: '数据组 · 张明远', percent: 92, status: 'success' }
]
</script>

<style scoped>
.card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}
.head-extra {
  font-size: calc(10.5px * var(--ui-font-scale));
  font-weight: 400;
  color: var(--retire-text-3);
}
.project-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.project-item {
  padding: 10px 2px;
  border-bottom: 1px solid var(--retire-border);
}
.project-item:last-child {
  border-bottom: 0;
  padding-bottom: 2px;
}
.project-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 7px;
}
.project-main {
  min-width: 0;
}
.project-name {
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
.project-owner {
  margin-top: 3px;
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}
.project-percent {
  font-size: calc(11px * var(--ui-font-scale));
  color: var(--retire-text-2);
  font-variant-numeric: tabular-nums;
}
</style>
