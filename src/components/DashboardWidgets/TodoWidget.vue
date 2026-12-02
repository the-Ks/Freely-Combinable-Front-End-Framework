<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>待办清单</span>
        <span class="head-extra">{{ doneCount }} / {{ tasks.length }} 已完成</span>
      </div>
    </template>

    <el-progress :percentage="percent" :stroke-width="6" :show-text="false" class="todo-progress" />

    <ul class="todo-list">
      <li v-for="t in tasks" :key="t.id" class="todo-item" :class="{ done: t.done }">
        <el-checkbox v-model="t.done" />
        <div class="todo-main">
          <div class="todo-title">{{ t.title }}</div>
          <div class="todo-meta">{{ t.meta }}</div>
        </div>
        <el-tag size="small" :type="t.type" effect="plain">{{ t.tag }}</el-tag>
      </li>
    </ul>
  </el-card>
</template>

<script setup>
import { computed, ref } from 'vue'

const tasks = ref([
  { id: 1, title: '审核 3 份入职材料', meta: '人力资源部 · 今天 18:00 前', tag: '人事', type: 'primary', done: false },
  { id: 2, title: '确认本月考勤异常名单', meta: '行政办公 · 明天', tag: '考勤', type: 'warning', done: false },
  { id: 3, title: '整理季度培训签到表', meta: '协同办公 · 本周五', tag: '培训', type: 'success', done: true },
  { id: 4, title: '更新系统权限台账', meta: '系统设置 · 下周一', tag: '权限', type: 'info', done: false }
])

const doneCount = computed(() => tasks.value.filter((t) => t.done).length)
const percent = computed(() => Math.round((doneCount.value / tasks.value.length) * 100))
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
.todo-progress {
  margin: 2px 0 10px;
}
.todo-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.todo-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 2px;
  border-bottom: 1px solid var(--retire-border);
}
.todo-item:last-child {
  border-bottom: 0;
}
.todo-item.done .todo-title {
  color: var(--retire-text-3);
  text-decoration: line-through;
}
.todo-main {
  flex: 1;
  min-width: 0;
}
.todo-title {
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
.todo-meta {
  margin-top: 3px;
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}
</style>
