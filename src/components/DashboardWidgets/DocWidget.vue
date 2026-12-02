<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>常用文档</span>
        <span class="head-extra">制度与模板 · 4 份</span>
      </div>
    </template>

    <div class="doc-grid">
      <button v-for="d in docs" :key="d.name" type="button" class="doc-item" @click="open(d)">
        <span class="doc-icon"
          ><el-icon><Document /></el-icon
        ></span>
        <span class="doc-main">
          <span class="doc-name">{{ d.name }}</span>
          <span class="doc-meta">{{ d.meta }}</span>
        </span>
        <span class="doc-size">{{ d.size }}</span>
      </button>
    </div>
  </el-card>
</template>

<script setup>
import { Document } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const docs = [
  { name: '员工入职手册', meta: '人力资源部 · 更新于 11-28', size: 'PDF', link: '/docs' },
  { name: '考勤与假期制度', meta: '行政办公 · 更新于 11-20', size: 'PDF', link: '/docs' },
  { name: '数据看板使用说明', meta: '数据组 · 更新于 11-12', size: 'DOC', link: '/docs' },
  { name: '系统权限申请模板', meta: '系统设置 · 更新于 10-30', size: 'XLS', link: '/docs' }
]

function open(d) {
  ElMessage.info(`「${d.name}」为演示条目，可在 docs 页接入真实文件`)
}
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
.doc-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.doc-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  text-align: left;
  cursor: pointer;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  transition:
    border-color 0.18s var(--retire-ease),
    background-color 0.18s var(--retire-ease);
}
.doc-item:hover {
  border-color: var(--retire-hover-edge);
  background: var(--retire-surface-2);
}
.doc-icon {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: var(--retire-primary-light);
  color: var(--retire-primary-dark);
  font-size: 15px;
}
.doc-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.doc-name {
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.doc-meta {
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.doc-size {
  flex-shrink: 0;
  font-size: calc(10px * var(--ui-font-scale));
  color: var(--retire-text-3);
  letter-spacing: 0.5px;
}

@media (max-width: 900px) {
  .doc-grid {
    grid-template-columns: 1fr;
  }
}
</style>
