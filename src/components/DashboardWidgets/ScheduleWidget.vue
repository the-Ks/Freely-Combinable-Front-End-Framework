<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>今日日程</span>
        <span class="head-extra">12 月 2 日 · 周三</span>
      </div>
    </template>

    <el-timeline class="schedule-line">
      <el-timeline-item
        v-for="item in items"
        :key="item.time"
        :timestamp="item.time"
        placement="top"
        :type="item.type"
        :hollow="item.hollow"
      >
        <div class="schedule-title">{{ item.title }}</div>
        <div class="schedule-sub">{{ item.place }}</div>
      </el-timeline-item>
    </el-timeline>
  </el-card>
</template>

<script setup>
const items = [
  { time: '09:30', title: '部门晨会', place: '三楼会议室 · 15 人', type: 'primary', hollow: false },
  { time: '11:00', title: '入职材料复核', place: '人力资源部 · 线上', type: 'success', hollow: true },
  { time: '14:30', title: '季度数据评审', place: '数据组 · 需带看板', type: 'warning', hollow: true },
  { time: '17:00', title: '权限变更确认', place: '系统设置 · 提交审批', type: 'info', hollow: true }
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
.schedule-line {
  padding: 4px 0 0 2px;
  margin-bottom: -12px;
}
.schedule-line :deep(.el-timeline-item) {
  padding-bottom: 14px;
}
.schedule-line :deep(.el-timeline-item__timestamp) {
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}
.schedule-title {
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
.schedule-sub {
  margin-top: 3px;
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}
</style>
