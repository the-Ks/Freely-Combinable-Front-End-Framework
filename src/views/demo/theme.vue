<template>
  <div class="demo-page">
    <div class="page-head">
      <h2>主题预览</h2>
      <p>配色 / 字体 / 形态、布局、明暗、密度、圆角与动效，统一在菜单最后的「框架调节」页调整，调完即刻生效。</p>
    </div>

    <el-card shadow="never" class="demo-card">
      <template #header>当前主题令牌</template>
      <div class="token-grid">
        <div v-for="t in tokens" :key="t.name" class="token-item">
          <span class="swatch" :style="{ background: `var(${t.varName})` }" />
          <div>
            <div class="token-name">{{ t.name }}</div>
            <code>{{ t.varName }}</code>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="never" class="demo-card">
      <template #header>文字层级示例</template>
      <p class="l1">一级文字 · 标题与关键数据</p>
      <p class="l2">二级文字 · 正文内容，适老化对比度已校准</p>
      <p class="l3">三级文字 · 辅助说明与次要信息</p>
    </el-card>

    <el-card shadow="never" class="demo-card">
      <template #header>状态标签</template>
      <el-space wrap>
        <el-tag type="primary">主色</el-tag>
        <el-tag type="success">成功</el-tag>
        <el-tag type="warning">警告</el-tag>
        <el-tag type="danger">危险</el-tag>
        <el-tag type="info">信息</el-tag>
      </el-space>
    </el-card>
  </div>
</template>

<script setup>
defineOptions({ name: 'DemoTheme' })
const tokens = [
  { name: '主色', varName: '--retire-primary' },
  { name: '深主色', varName: '--retire-primary-dark' },
  { name: '主色前景', varName: '--retire-primary-fg' },
  { name: '页面底色', varName: '--retire-bg' },
  { name: '卡片表面', varName: '--retire-surface' },
  { name: '次级表面', varName: '--retire-surface-2' },
  { name: '边框', varName: '--retire-border' },
  { name: '一级文字', varName: '--retire-text-1' }
]
</script>

<style scoped>
.demo-page { padding: 4px 0 16px; }
.page-head h2 { margin: 0; font-size: 20px; color: var(--retire-text-1, #1f2937); }
.page-head p { margin: 8px 0 18px; font-size: 13px; color: var(--retire-text-2, #6b7280); }
.demo-card { margin-bottom: 16px; }
.token-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px; }
.token-item { display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid var(--retire-border, #e5e7eb); border-radius: 10px; }
.swatch { width: 40px; height: 40px; border-radius: 8px; border: 1px solid rgba(0, 0, 0, .08); flex-shrink: 0; }
.token-name { font-size: 14px; color: var(--retire-text-1, #1f2937); font-weight: 600; }
code { font-size: 11px; color: var(--retire-text-3, #9aa3b2); }
.l1 { font-size: 18px; color: var(--retire-text-1, #1f2937); }
.l2 { font-size: 14px; color: var(--retire-text-2, #6b7280); }
.l3 { font-size: 12px; color: var(--retire-text-3, #9aa3b2); }
</style>
