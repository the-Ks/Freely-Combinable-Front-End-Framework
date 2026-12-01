<template>
  <el-card shadow="never" class="widget-card notice-card">
    <template #header>
      <div class="card-head">
        <span>最近消息</span>
        <span class="head-extra">4 条</span>
      </div>
    </template>
    <ul class="notice-list">
      <li v-for="item in notices" :key="item.title" class="notice-item">
        <span class="notice-dot" :class="item.type"></span>
        <div class="notice-body">
          <div class="notice-title">{{ item.title }}</div>
          <div class="notice-time">{{ item.time }}</div>
        </div>
        <el-tag :type="item.type" size="small" effect="light">{{ item.label }}</el-tag>
      </li>
    </ul>
  </el-card>
</template>

<script setup>
const notices = [
  { title: '账号安全验证提醒', time: '10:24', type: 'primary', label: '未读' },
  { title: '员工入职信息待审核', time: '今天 09:48', type: 'success', label: '待处理' },
  { title: '平台例行维护通知', time: '昨天 16:45', type: 'warning', label: '公告' },
  { title: '权限变更已生效', time: '周一 11:08', type: 'info', label: '已读' }
]
</script>

<style scoped>
.card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.head-extra { font-size: calc(10.5px * var(--ui-font-scale)); font-weight: 400; color: var(--retire-text-3); }
.notice-list { margin: 0; padding: 0; list-style: none; }
.notice-item { display: flex; align-items: center; gap: 10px; padding: 10px 2px; border-bottom: 1px solid var(--retire-border); }
.notice-item:last-child { border-bottom: 0; }
.notice-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--retire-primary); flex-shrink: 0; }
.notice-dot.success { background: var(--el-color-success); }
.notice-dot.warning { background: var(--el-color-warning); }
.notice-dot.info { background: var(--el-color-info); }
.notice-body { flex: 1; min-width: 0; }
.notice-title { font-size: calc(12px * var(--ui-font-scale)); color: var(--retire-text-1); }
.notice-time { margin-top: 3px; font-size: calc(10.5px * var(--ui-font-scale)); color: var(--retire-text-3); }
</style>
