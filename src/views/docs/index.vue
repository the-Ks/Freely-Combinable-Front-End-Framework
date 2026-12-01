<template>
  <div class="docs-page">
    <header class="docs-head">
      <div class="docs-head-text">
        <h2>使用文档</h2>
        <p>四份文档同源：给团队里的人读、给 AI 助手读、给后端对接用，另附一份演进计划。
          功能清单覆盖布局、配色、字体、形态、明暗、密度、圆角、动效、工作台模块、全部功能页面与系统设置，供按需取舍。</p>
      </div>
      <div class="docs-head-actions">
        <el-button size="small" @click="copyCurrent">
          <el-icon><DocumentCopy /></el-icon>复制 Markdown
        </el-button>
        <el-button size="small" type="primary" @click="downloadCurrent">
          <el-icon><Download /></el-icon>下载本文档
        </el-button>
      </div>
    </header>

    <nav class="docs-tabs">
      <button
        v-for="t in TABS"
        :key="t.id"
        type="button"
        class="docs-tab"
        :class="{ active: active === t.id }"
        @click="active = t.id"
      >
        {{ t.name }}
        <span class="docs-tab-sub">{{ t.hint }}</span>
      </button>
    </nav>

    <div class="docs-body">
      <div class="docs-paper" v-html="rendered"></div>
    </div>
  </div>
</template>

<script setup>
defineOptions({ name: 'DocsPage' })
import { computed, ref } from 'vue'
import { DocumentCopy, Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { renderMarkdown } from './md'

/* 文档内容与 docs/*.md 同源：改文档请改 md 文件，这里只负责渲染 */
import humanMd from '../../../docs/人阅版.md?raw'
import aiMd from '../../../docs/AI版.md?raw'
import apiMd from '../../../docs/接口说明.md?raw'
import planMd from '../../../docs/改进计划.md?raw'

const TABS = [
  { id: 'human', name: '人阅版', hint: '给团队成员', file: '人阅版.md', md: humanMd },
  { id: 'ai', name: 'AI 版', hint: '给 AI 助手', file: 'AI版.md', md: aiMd },
  { id: 'api', name: '接口说明', hint: '给后端对接', file: '接口说明.md', md: apiMd },
  { id: 'plan', name: '改进计划', hint: '演进路线', file: '改进计划.md', md: planMd }
]

const active = ref('human')
const current = computed(() => TABS.find((t) => t.id === active.value))
const rendered = computed(() => renderMarkdown(current.value.md))

async function copyCurrent() {
  try {
    await navigator.clipboard.writeText(current.value.md)
    ElMessage.success(`已复制《${current.value.name}》Markdown，可直接粘贴给 AI`)
  } catch (e) {
    ElMessage.warning('浏览器拒绝了剪贴板访问，请手动选择文本复制')
  }
}

function downloadCurrent() {
  const blob = new Blob([current.value.md], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = current.value.file
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<style scoped>
.docs-page {
  display: flex; flex-direction: column;
  height: 100%; min-height: 0;
  background: var(--retire-bg);
}

/* 页头 */
.docs-head {
  display: flex; align-items: flex-start; justify-content: space-between; gap: 16px;
  padding: 18px 22px 14px;
  border-bottom: 1px solid var(--retire-border);
  background: var(--retire-surface);
}
.docs-head-text h2 { margin: 0 0 4px; font-size: calc(20px * var(--ui-font-scale)); color: var(--retire-text-1); }
.docs-head-text p { margin: 0; font-size: calc(12.5px * var(--ui-font-scale)); line-height: 1.7; color: var(--retire-text-3); max-width: 720px; }
.docs-head-actions { display: flex; gap: 8px; flex-shrink: 0; }

/* Tab 切换 */
.docs-tabs {
  display: flex; gap: 4px; padding: 10px 22px 0;
  border-bottom: 1px solid var(--retire-border);
  background: var(--retire-surface);
}
.docs-tab {
  display: flex; align-items: baseline; gap: 8px;
  padding: 9px 16px 11px;
  border: 0; border-bottom: 2px solid transparent; border-radius: 8px 8px 0 0;
  background: transparent; cursor: pointer;
  font-size: calc(14px * var(--ui-font-scale)); font-weight: 500;
  color: var(--retire-text-3);
  transition: color .18s var(--retire-ease), border-color .18s var(--retire-ease), background-color .18s var(--retire-ease);
}
.docs-tab:hover { color: var(--retire-primary-dark); background: var(--retire-hover-bg); }
.docs-tab.active { color: var(--retire-primary-dark); border-bottom-color: var(--retire-primary); font-weight: 600; }
.docs-tab-sub { font-size: calc(11px * var(--ui-font-scale)); font-weight: 400; color: var(--retire-text-3); opacity: .8; }

/* 正文滚动区 */
.docs-body { flex: 1; min-height: 0; overflow-y: auto; padding: 22px; }
.docs-paper {
  max-width: 920px; margin: 0 auto;
  background: var(--retire-surface);
  border: 1px solid var(--retire-border);
  border-radius: calc(12px * var(--ui-radius-scale));
  box-shadow: var(--retire-shadow-sm);
  padding: 30px 34px 40px;
  color: var(--retire-text-1);
  font-size: calc(14px * var(--ui-font-scale));
  line-height: 1.85;
}

/* ---- Markdown 渲染样式 ---- */
.docs-paper :deep(h1) { font-size: calc(22px * var(--ui-font-scale)); margin: 0 0 18px; padding-bottom: 10px; border-bottom: 1px solid var(--retire-border); }
.docs-paper :deep(h2) { font-size: calc(18px * var(--ui-font-scale)); margin: 30px 0 12px; color: var(--retire-text-1); }
.docs-paper :deep(h3) { font-size: calc(15.5px * var(--ui-font-scale)); margin: 22px 0 8px; color: var(--retire-text-2); }
.docs-paper :deep(h4) { font-size: calc(14px * var(--ui-font-scale)); margin: 18px 0 6px; color: var(--retire-text-2); }
.docs-paper :deep(p) { margin: 8px 0; }
.docs-paper :deep(strong) { color: var(--retire-text-1); font-weight: 600; }
.docs-paper :deep(code) {
  padding: 2px 6px; border-radius: 5px;
  background: var(--retire-surface-2);
  border: 1px solid var(--retire-border);
  font-family: Consolas, Monaco, monospace;
  font-size: calc(12.5px * var(--ui-font-scale));
  color: var(--retire-primary-dark);
}
.docs-paper :deep(.md-code) {
  margin: 12px 0; padding: 14px 16px;
  border-radius: 9px; overflow-x: auto;
  background: var(--retire-surface-2);
  border: 1px solid var(--retire-border);
}
.docs-paper :deep(.md-code code) { padding: 0; border: 0; background: none; color: var(--retire-text-1); font-size: calc(12.5px * var(--ui-font-scale)); }
.docs-paper :deep(.md-quote) {
  margin: 12px 0; padding: 10px 16px;
  border-left: 3px solid var(--retire-primary);
  background: var(--retire-primary-light);
  border-radius: 0 8px 8px 0;
  color: var(--retire-text-2);
}
.docs-paper :deep(.md-hr) { border: 0; border-top: 1px solid var(--retire-border); margin: 22px 0; }
.docs-paper :deep(.md-ul), .docs-paper :deep(.md-ol) { margin: 8px 0; padding-left: 22px; }
.docs-paper :deep(.md-ul li), .docs-paper :deep(.md-ol li) { margin: 4px 0; }
.docs-paper :deep(.md-ul li) { list-style: disc; }
.docs-paper :deep(.md-ol li) { list-style: decimal; }

/* 表格：横向滚动兜底窄屏 */
.docs-paper :deep(.md-table-wrap) { margin: 14px 0; overflow-x: auto; }
.docs-paper :deep(.md-table) {
  width: 100%; border-collapse: collapse;
  font-size: calc(13px * var(--ui-font-scale)); line-height: 1.6;
}
.docs-paper :deep(.md-table th), .docs-paper :deep(.md-table td) {
  padding: 9px 12px; text-align: left; vertical-align: top;
  border: 1px solid var(--retire-border);
}
.docs-paper :deep(.md-table th) { background: var(--retire-surface-2); color: var(--retire-text-2); font-weight: 600; white-space: nowrap; }
.docs-paper :deep(.md-table td) { color: var(--retire-text-2); }
.docs-paper :deep(.md-table tr:hover td) { background: var(--retire-hover-bg); }
.docs-paper :deep(a) { color: var(--retire-primary); text-decoration: none; border-bottom: 1px solid rgb(var(--retire-glow-rgb) / .35); }
.docs-paper :deep(a:hover) { color: var(--retire-primary-dark); }

@media (max-width: 720px) {
  .docs-head { flex-direction: column; }
  .docs-paper { padding: 20px 18px 28px; }
}
</style>
