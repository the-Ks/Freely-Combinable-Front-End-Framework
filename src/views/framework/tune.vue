<template>
  <div class="tune-page">
    <!-- 页头：说明 + 常用快捷操作 -->
    <header class="tune-head">
      <div class="tune-head-text">
        <h2>框架调节</h2>
        <p>左侧改配置，右侧即时看效果；所有选择自动保存，刷新后仍然生效。</p>
      </div>
      <div class="tune-head-actions">
        <el-tag v-if="settings.activeScheme" size="small" effect="plain">{{ settings.activeScheme.name }}</el-tag>
        <el-tag v-else size="small" effect="plain" type="info">自定义组合</el-tag>
        <el-button size="small" type="primary" :loading="ejecting" @click="onEject">导出成品</el-button>
        <el-button size="small" type="primary" plain @click="openFloating">
          <el-icon><Setting /></el-icon>悬浮窗调节
        </el-button>
        <el-button size="small" @click="onRandomize">
          <el-icon><MagicStick /></el-icon>随机搭配
        </el-button>
        <el-button size="small" @click="confirmReset">恢复默认</el-button>
      </div>
    </header>

    <div class="tune-body">
      <!-- 左：调节面板 -->
      <aside class="tune-panel">
        <div class="tune-panel-bar">
          <span class="tune-panel-title">调节项</span>
          <span class="tune-panel-sub">{{ settings.summary }}</span>
        </div>
        <SettingsPanel v-model:tab="activeTab" class="tune-panel-body" />
      </aside>

      <!-- 右：占位预览 -->
      <section class="tune-preview">
        <div class="preview-bar">
          <span class="preview-bar-title">效果预览</span>
          <span class="preview-bar-sub">以下内容全部是占位符，只用于观察配色、字体、圆角、密度与动效</span>
        </div>

        <div class="preview-scroll">
          <div class="pv-stage">
            <!-- 标题区 -->
            <div class="pv-pagehead">
              <div class="pv-title">员工台账</div>
              <div class="pv-sub">集中维护全公司员工档案，支持按部门、在职状态筛选与批量导入导出。</div>
            </div>

            <!-- 控件区 -->
            <div class="pv-card pv-toolbar">
              <el-button type="primary" size="small">主要按钮</el-button>
              <el-button size="small">次要按钮</el-button>
              <el-button size="small" text>文字按钮</el-button>
              <el-input size="small" placeholder="输入框占位" class="pv-input" />
              <el-tag size="small">标签</el-tag>
              <el-tag size="small" type="success">成功</el-tag>
              <el-tag size="small" type="warning">警示</el-tag>
              <el-switch :model-value="true" size="small" />
            </div>

            <!-- 统计卡：纯色块占位，观察 8 色搭配与投影 -->
            <div class="pv-stats">
              <div v-for="n in 3" :key="n" class="pv-stat" :class="`tone-${n}`">
                <i class="pv-ph" style="width: 46%"></i>
                <i class="pv-ph pv-ph-lg" :style="{ width: [58, 42, 50][n - 1] + '%' }"></i>
                <i class="pv-ph" style="width: 72%"></i>
              </div>
            </div>

            <!-- 表格 + 图表 -->
            <div class="pv-two">
              <div class="pv-card">
                <div class="pv-card-head">
                  <span>员工列表</span>
                  <span class="pv-card-sub">观察行高与分割线</span>
                </div>
                <div class="pv-table">
                  <div class="pv-tr pv-th">
                    <span>名称</span><span>状态</span><span>更新时间</span><span>操作</span>
                  </div>
                  <div v-for="n in 3" :key="n" class="pv-tr">
                    <span class="pv-cell"><i class="pv-ph" style="width: 78%"></i></span>
                    <span class="pv-cell">
                      <el-tag size="small" :type="n === 2 ? 'warning' : 'success'">{{
                        n === 2 ? '待处理' : '已完成'
                      }}</el-tag>
                    </span>
                    <span class="pv-cell"><i class="pv-ph" style="width: 62%"></i></span>
                    <span class="pv-cell"><i class="pv-ph" style="width: 40%"></i></span>
                  </div>
                </div>
              </div>

              <div class="pv-card">
                <div class="pv-card-head">
                  <span>人员分布</span>
                  <span class="pv-card-sub">纯 CSS 柱状</span>
                </div>
                <div class="pv-bars" aria-hidden="true">
                  <i v-for="(h, i) in bars" :key="i" :style="{ height: h + '%' }"></i>
                </div>
              </div>
            </div>

            <!-- 文字层级 -->
            <div class="pv-card">
              <div class="pv-card-head">
                <span>文字层级</span>
                <span class="pv-card-sub">标题 / 正文 / 说明</span>
              </div>
              <div class="pv-h3">调整说明</div>
              <div class="pv-h4">实时预览</div>
              <p class="pv-p">
                企业内部信息管理平台覆盖人事、行政、协同与数据报表等场景。切换字体或调整缩放后，
                这里的断行位置会变化，可以直接判断可读性，而不必被真实业务内容干扰。
              </p>
              <div class="pv-note">以下内容仅用于观察主题效果 · 弱化色 · 对照层级</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
defineOptions({ name: 'FrameworkTune' })
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { MagicStick, Setting } from '@element-plus/icons-vue'
import { useSettingsStore, useFloatWindowStore } from '@/store'
import { useEject } from '@/generator/useEject'
import SettingsPanel from '@/components/FrameworkSettings/SettingsPanel.vue'

const route = useRoute()
const router = useRouter()
const settings = useSettingsStore()
const fw = useFloatWindowStore()
const { ejecting, eject } = useEject()

const TABS = ['modules', 'layout', 'palette', 'theme', 'typography', 'advanced']
const activeTab = ref(TABS.includes(route.query.tab) ? route.query.tab : 'modules')

/** 预览柱状图：固定比例，只用来观察图表色与柱间距 */
const bars = [42, 66, 38, 82, 55, 70, 46, 60]

/** 从完整预览页切回悬浮窗：保留当前 Tab，调节时可直接看真实业务页面 */
function openFloating() {
  fw.open(activeTab.value)
  router.push('/dashboard').catch(() => {})
}

function onRandomize() {
  settings.randomize()
  ElMessage.success('已生成一组随机搭配')
}

async function onEject() {
  await eject(settings.config)
}

async function confirmReset() {
  try {
    await ElMessageBox.confirm('恢复默认会清掉当前所有主题、布局与模块编排，确定继续吗？', '恢复默认', {
      type: 'warning',
      confirmButtonText: '恢复默认',
      cancelButtonText: '取消'
    })
  } catch (e) {
    return
  }
  settings.reset()
  ElMessage.success('已恢复默认配置')
}
</script>

<style scoped>
.tune-page {
  /* 子页面顶部有一行「返回」占 22px（20 高 + 2 外边距），
     这里扣掉它，页面刚好铺满可视区，不会多出一条外层滚动条。
     注意：scoped 里的 :global() 会被编译掉，父级类名在这里不可靠，所以直接按常量扣。 */
  height: calc(100% - 22px);
  min-height: 0;
  display: flex;
  flex-direction: column;
}

/* ---------- 页头 ---------- */
.tune-head {
  flex-shrink: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  padding-bottom: 12px;
}
.tune-head-text h2 {
  margin: 0;
  font-family: var(--retire-font-title);
  letter-spacing: var(--retire-title-ls);
  font-size: calc(19px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
.tune-head-text p {
  margin: 6px 0 0;
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-2);
}
.tune-head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* ---------- 两栏 ---------- */
.tune-body {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 372px minmax(0, 1fr);
  gap: 14px;
}

.tune-panel {
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--retire-panel-border-color);
  border-radius: var(--retire-panel-radius);
  background: var(--retire-surface);
  box-shadow: var(--retire-panel-shadow);
  overflow: hidden;
}
.tune-panel-bar {
  flex-shrink: 0;
  padding: 12px 14px 8px;
  border-bottom: 1px solid var(--retire-border);
}
.tune-panel-title {
  display: block;
  font-size: calc(13px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.tune-panel-sub {
  display: block;
  margin-top: 3px;
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tune-panel-body {
  flex: 1;
  min-height: 0;
}

/* ---------- 预览 ---------- */
.tune-preview {
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--retire-panel-border-color);
  border-radius: var(--retire-panel-radius);
  background: var(--retire-bg);
  box-shadow: var(--retire-panel-shadow);
  overflow: hidden;
}
.preview-bar {
  flex-shrink: 0;
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 12px 16px 8px;
  border-bottom: 1px dashed var(--retire-border);
}
.preview-bar-title {
  font-size: calc(13px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.preview-bar-sub {
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}

.preview-scroll {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.pv-stage {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pv-pagehead {
  padding: 2px 2px 0;
}
.pv-title {
  font-family: var(--retire-font-title);
  letter-spacing: var(--retire-title-ls);
  font-size: calc(18px * var(--ui-font-scale));
  font-weight: 700;
  color: var(--retire-text-1);
}
.pv-sub {
  margin-top: 6px;
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-3);
}

.pv-card {
  padding: 12px 14px;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
}
.pv-card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
  font-size: calc(12px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.pv-card-sub {
  font-weight: 400;
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}

.pv-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.pv-input {
  width: 130px;
}

/* 统计卡：复用全局 tone-1..8，能看到多色搭配是否协调 */
.pv-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
.pv-stat {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  min-height: 86px;
  border-radius: var(--retire-ui-radius-sm);
  color: var(--retire-on-tone-fg, var(--retire-icon-fg));
  text-shadow: var(--retire-on-tone-shadow);
}
.pv-ph {
  display: block;
  height: 8px;
  border-radius: 3px;
  background: currentColor;
  opacity: 0.42;
}
.pv-ph-lg {
  height: 18px;
  opacity: 0.72;
}

.pv-two {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  gap: 10px;
}

/* 表格：行高直接反映密度设置 */
.pv-table {
  border-top: 1px solid var(--retire-border);
}
.pv-tr {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) 88px minmax(0, 1fr) 64px;
  align-items: center;
  gap: 8px;
  padding: 8px 2px;
  border-bottom: 1px solid var(--retire-border);
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-2);
}
.pv-tr:last-child {
  border-bottom: 0;
}
.pv-th {
  font-weight: 600;
  color: var(--retire-text-1);
  background: var(--retire-surface-2);
  padding-left: 8px;
  padding-right: 8px;
  border-radius: 4px;
}
.pv-cell {
  min-width: 0;
  display: block;
}

/* 图表：纯 CSS 柱，颜色取当前主色 */
.pv-bars {
  height: 104px;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 0 2px;
  border-bottom: 1px solid var(--retire-border);
}
.pv-bars i {
  flex: 1;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(180deg, rgb(var(--retire-glow-rgb) / 0.78), rgb(var(--retire-glow-rgb) / 0.26));
}

/* 文字层级 */
.pv-h3 {
  font-family: var(--retire-font-title);
  font-size: calc(17px * var(--ui-font-scale));
  font-weight: 700;
  color: var(--retire-text-1);
}
.pv-h4 {
  margin-top: 8px;
  font-size: calc(14px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.pv-p {
  margin: 8px 0 0;
  font-size: calc(13px * var(--ui-font-scale));
  line-height: var(--retire-line-height, 1.75);
  color: var(--retire-text-2);
}
.pv-note {
  margin-top: 10px;
  font-size: calc(11px * var(--ui-font-scale));
  color: var(--retire-text-3);
}

/* 窄屏：上下堆叠，面板限高，页面整体滚动 */
@media (max-width: 1080px) {
  .tune-page {
    height: auto;
  }
  .tune-head {
    flex-direction: column;
    align-items: flex-start;
  }
  .tune-body {
    grid-template-columns: minmax(0, 1fr);
  }
  .tune-panel {
    max-height: 62vh;
  }
  .tune-preview {
    min-height: 420px;
  }
  .pv-two {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 720px) {
  .pv-stats {
    grid-template-columns: minmax(0, 1fr);
  }
  .pv-tr {
    grid-template-columns: minmax(0, 1.2fr) 76px minmax(0, 1fr) 48px;
  }
}
</style>
