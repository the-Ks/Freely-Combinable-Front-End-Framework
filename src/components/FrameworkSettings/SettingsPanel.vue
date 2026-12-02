<template>
  <!--
    框架调节面板：只负责「改配置」，不关心放在哪里。
    - 页面用：views/framework/tune.vue 左栏
    - 不依赖抽屉/弹层，因此不会遮挡预览，调节时能看到真实效果
  -->
  <div class="fs-panel">
    <el-tabs v-model="activeTab" class="fs-tabs" stretch>
      <!-- ================= 模块 ================= -->
      <el-tab-pane label="模块" name="modules">
        <div class="fs-section">
          <div class="fs-hint">拖动行调整工作台顺序；右侧开关控制模块是否显示，宽度决定它占几列。</div>
          <div class="module-list">
            <div
              v-for="m in settings.config.modules"
              :key="m.id"
              class="module-row"
              :class="{ off: !m.enabled, dragging: draggingId === m.id }"
              draggable="true"
              @dragstart="onDragStart(m.id)"
              @dragend="draggingId = ''"
              @dragover.prevent
              @drop="onDrop(m.id)"
            >
              <span class="drag-handle" aria-hidden="true"
                ><el-icon><Rank /></el-icon
              ></span>
              <div class="module-main">
                <div class="module-name">{{ meta(m.id).name }}</div>
                <div class="module-desc">{{ meta(m.id).desc }}</div>
              </div>
              <el-select
                :model-value="m.span"
                size="small"
                class="span-select"
                @update:model-value="(v) => settings.setModuleSpan(m.id, v)"
              >
                <el-option v-for="s in spans" :key="s.value" :label="s.label" :value="s.value" />
              </el-select>
              <el-switch :model-value="m.enabled" size="small" @change="() => settings.toggleModule(m.id)" />
              <div class="move-btns">
                <button type="button" :disabled="isFirst(m.id)" title="上移" @click="settings.shiftModule(m.id, -1)">
                  <el-icon><Top /></el-icon>
                </button>
                <button type="button" :disabled="isLast(m.id)" title="下移" @click="settings.shiftModule(m.id, 1)">
                  <el-icon><Bottom /></el-icon>
                </button>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- ================= 布局 ================= -->
      <el-tab-pane label="布局" name="layout">
        <div class="fs-section">
          <div class="fs-subtitle">壳层形态</div>
          <div class="card-grid">
            <button
              v-for="l in layouts"
              :key="l.id"
              type="button"
              class="choice-card"
              :class="{ active: settings.config.layout === l.id }"
              @click="settings.setLayout(l.id)"
            >
              <span class="layout-visual" :data-shape="l.id"><i></i><i></i><i></i></span>
              <span class="choice-name">{{ l.name }}</span>
              <span class="choice-desc">{{ l.desc }}</span>
            </button>
          </div>

          <div class="fs-subtitle">显示开关</div>
          <div class="switch-row">
            <span>显示面包屑</span>
            <el-switch
              :model-value="settings.config.showBreadcrumb"
              @change="(v) => settings.setToggle('showBreadcrumb', v)"
            />
          </div>
          <div class="switch-row">
            <span>显示返回工作台</span>
            <el-switch
              :model-value="settings.config.showHomeButton"
              @change="(v) => settings.setToggle('showHomeButton', v)"
            />
          </div>
          <div class="switch-row">
            <span>折叠侧栏为图标轨</span>
            <el-switch
              :model-value="settings.config.sidebarCollapsed"
              :disabled="!hasSidebar"
              @change="(v) => settings.setToggle('sidebarCollapsed', v)"
            />
          </div>
          <div class="switch-row">
            <span>多页签导航</span>
            <el-switch :model-value="settings.config.tagsView" @change="(v) => settings.setToggle('tagsView', v)" />
          </div>
          <div class="switch-row">
            <span>显示品牌 LOGO</span>
            <el-switch :model-value="settings.config.showLogo" @change="(v) => settings.setToggle('showLogo', v)" />
          </div>
          <div class="switch-row">
            <span>手风琴菜单</span>
            <el-switch
              :model-value="settings.config.menuAccordion"
              @change="(v) => settings.setToggle('menuAccordion', v)"
            />
          </div>
          <div class="switch-row">
            <span>显示菜单图标</span>
            <el-switch
              :model-value="settings.config.showMenuIcon"
              @change="(v) => settings.setToggle('showMenuIcon', v)"
            />
          </div>
          <div class="switch-row">
            <span>显示页脚版权</span>
            <el-switch :model-value="settings.config.showFooter" @change="(v) => settings.setToggle('showFooter', v)" />
          </div>

          <div class="fs-subtitle">尺寸与留白</div>
          <div class="slider-row">
            <span class="slider-label">顶栏高</span>
            <el-slider
              class="slider"
              size="small"
              :model-value="settings.config.headerHeight"
              :min="48"
              :max="76"
              :step="4"
              @update:model-value="(v) => settings.setHeaderHeight(v, false)"
              @change="(v) => settings.setHeaderHeight(v)"
            />
            <span class="slider-value">{{ settings.config.headerHeight }}px</span>
          </div>
          <div v-if="!hasSidebar" class="fs-hint fs-hint-tight">当前壳层没有侧栏，侧栏宽度不生效。</div>
          <div class="slider-row" :class="{ muted: !hasSidebar }">
            <span class="slider-label">侧栏宽</span>
            <el-slider
              class="slider"
              size="small"
              :model-value="settings.config.sidebarWidth"
              :min="180"
              :max="280"
              :step="10"
              :disabled="!hasSidebar"
              @update:model-value="(v) => settings.setSidebarWidth(v, false)"
              @change="(v) => settings.setSidebarWidth(v)"
            />
            <span class="slider-value">{{ settings.config.sidebarWidth }}px</span>
          </div>

          <div class="slider-row">
            <span class="slider-label">内容留白</span>
            <el-slider
              class="slider"
              size="small"
              :model-value="settings.config.contentPad"
              :min="0"
              :max="32"
              :step="4"
              @update:model-value="(v) => settings.setContentPad(v, false)"
              @change="(v) => settings.setContentPad(v)"
            />
            <span class="slider-value">{{ settings.config.contentPad }}px</span>
          </div>

          <div class="fs-subtitle">内容区宽度</div>
          <div class="mini-grid">
            <button
              v-for="w in contentWidths"
              :key="w.id"
              type="button"
              class="mini-opt"
              :class="{ active: settings.config.contentWidth === w.id }"
              :title="w.desc"
              :aria-label="w.name"
              @click="settings.setContentWidth(w.id)"
            >
              {{ w.name }}
            </button>
          </div>

          <div class="fs-subtitle">侧栏配色</div>
          <div class="mini-grid mini-grid-2">
            <button
              v-for="s in sidebarThemes"
              :key="s.id"
              type="button"
              class="mini-opt"
              :class="{ active: settings.config.sidebarTheme === s.id }"
              :title="s.desc"
              :aria-label="s.name"
              @click="settings.setSidebarTheme(s.id)"
            >
              {{ s.name }}
            </button>
          </div>

          <div class="fs-subtitle">页签风格</div>
          <div class="mini-grid mini-grid-3">
            <button
              v-for="t in tagsStyles"
              :key="t.id"
              type="button"
              class="mini-opt"
              :class="{ active: settings.config.tagsStyle === t.id }"
              :title="t.desc"
              :aria-label="t.name"
              @click="settings.setTagsStyle(t.id)"
            >
              {{ t.name }}
            </button>
          </div>
        </div>
      </el-tab-pane>

      <!-- ================= 调色盘 ================= -->
      <el-tab-pane label="调色盘" name="palette">
        <div class="fs-section">
          <div class="fs-hint">
            三条独立轴可以任意组合：配色管色块与图表，字体管正文与标题，形态管圆角、投影与底纹。点选即生效。
          </div>

          <div class="pal-group">
            <div class="pal-head">
              <span class="pal-title">配色</span>
              <span class="pal-sub">色块 · 图表 · 头图</span>
            </div>
            <div class="opt-grid">
              <button
                v-for="p in palettes"
                :key="p.id"
                type="button"
                class="opt"
                :class="{ active: settings.config.palette === p.id }"
                :title="p.desc"
                @click="settings.setPalette(p.id)"
              >
                <span class="dot" :style="{ background: dotStyle(p) }"></span>
                <span class="opt-name">{{ p.name }}</span>
              </button>
            </div>
          </div>

          <div class="pal-group">
            <div class="pal-head">
              <span class="pal-title">字体</span>
              <span class="pal-sub">标题与数字跟随</span>
            </div>
            <div class="opt-grid">
              <button
                v-for="f in fonts"
                :key="f.id"
                type="button"
                class="opt"
                :class="{ active: settings.config.font === f.id }"
                :title="f.desc"
                @click="settings.setFont(f.id)"
              >
                <span class="font-sample" :style="{ fontFamily: `var(${f.cssVar})` }">永 Aa</span>
                <span class="opt-name">{{ f.name }}</span>
              </button>
            </div>
          </div>

          <div class="pal-group">
            <div class="pal-head">
              <span class="pal-title">形态</span>
              <span class="pal-sub">圆角 · 投影 · 底纹</span>
            </div>
            <div class="opt-grid">
              <button
                v-for="s in skins"
                :key="s.id"
                type="button"
                class="opt"
                :class="{ active: settings.config.skin === s.id }"
                :title="s.desc"
                @click="settings.setSkin(s.id)"
              >
                <span class="skin-sample" :data-s="s.id"></span>
                <span class="opt-name">{{ s.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- ================= 主题 ================= -->
      <el-tab-pane label="主题" name="theme">
        <div class="fs-section">
          <div class="fs-subtitle">整套方案</div>
          <div class="scheme-grid">
            <button
              v-for="s in schemes"
              :key="s.id"
              type="button"
              class="scheme-card"
              :class="{ active: settings.config.schemeId === s.id }"
              :title="s.desc"
              @click="settings.applyScheme(s.id)"
            >
              <el-icon><component :is="icon(s.icon)" /></el-icon>
              <span>{{ s.name }}</span>
            </button>
          </div>

          <div class="fs-subtitle">明暗</div>
          <el-radio-group
            :model-value="settings.config.mode"
            size="small"
            @update:model-value="(v) => settings.setMode(v)"
          >
            <el-radio-button v-for="m in modes" :key="m.id" :value="m.id">{{ m.name }}</el-radio-button>
          </el-radio-group>

          <div class="fs-subtitle">自定义主色 <span class="fs-unit">留空则使用当前配色</span></div>
          <div class="primary-editor">
            <input
              type="color"
              class="color-input"
              :value="settings.config.primaryOverride || '#7e9cb5'"
              aria-label="选择主色"
              @input="onColorInput"
            />
            <el-input
              :model-value="settings.config.primaryOverride"
              size="small"
              placeholder="#RRGGBB，留空还原"
              @change="(v) => settings.setPrimary(v)"
            />
            <el-button size="small" @click="settings.clearPrimary()">还原</el-button>
          </div>
          <div class="swatches">
            <button
              v-for="c in quickColors"
              :key="c"
              type="button"
              class="swatch"
              :style="{ background: c }"
              :title="c"
              @click="settings.setPrimary(c)"
            ></button>
          </div>
        </div>
      </el-tab-pane>

      <!-- ================= 排版 ================= -->
      <el-tab-pane label="排版" name="typography">
        <div class="fs-section">
          <div class="fs-subtitle">界面密度</div>
          <el-radio-group
            :model-value="settings.config.density"
            size="small"
            @update:model-value="(v) => settings.setDensity(v)"
          >
            <el-radio-button v-for="d in densities" :key="d.id" :value="d.id">{{ d.name }}</el-radio-button>
          </el-radio-group>
          <div class="slider-row">
            <span class="slider-label">字体缩放</span>
            <el-slider
              :model-value="settings.config.fontScale"
              :min="0.85"
              :max="1.4"
              :step="0.05"
              :show-tooltip="false"
              class="slider"
              @update:model-value="(v) => settings.setFontScale(v)"
            />
            <span class="slider-value">{{ Math.round(settings.config.fontScale * 100) }}%</span>
          </div>

          <div class="fs-subtitle">圆角覆盖</div>
          <el-radio-group
            :model-value="settings.config.radius"
            size="small"
            @update:model-value="(v) => settings.setRadius(v)"
          >
            <el-radio-button v-for="r in radiuses" :key="r.id" :value="r.id">{{ r.name }}</el-radio-button>
          </el-radio-group>
          <div class="slider-row">
            <span class="slider-label">圆角倍率</span>
            <el-slider
              :model-value="settings.config.radiusScale"
              :min="0.6"
              :max="1.8"
              :step="0.1"
              :show-tooltip="false"
              class="slider"
              @update:model-value="(v) => settings.setRadiusScale(v)"
            />
            <span class="slider-value">{{ settings.config.radiusScale.toFixed(1) }}×</span>
          </div>

          <div class="fs-subtitle">动效强度</div>
          <el-radio-group
            :model-value="settings.config.motion"
            size="small"
            @update:model-value="(v) => settings.setMotion(v)"
          >
            <el-radio-button v-for="m in motions" :key="m.id" :value="m.id">{{ m.name }}</el-radio-button>
          </el-radio-group>
          <div class="fs-hint fs-hint-tight">
            密度决定间距与表格行高，字体缩放与密度相乘生效；圆角倍率在形态定义的基础上再缩放。
          </div>
        </div>
      </el-tab-pane>

      <!-- ================= 高级 ================= -->
      <el-tab-pane label="高级" name="advanced">
        <div class="fs-section">
          <div class="fs-subtitle">快捷操作</div>
          <div class="btn-row">
            <el-button type="primary" @click="onRandomize">
              <el-icon><MagicStick /></el-icon>随机搭配
            </el-button>
            <el-button @click="confirmReset">恢复默认</el-button>
          </div>

          <div class="fs-subtitle">配置迁移</div>
          <div class="fs-hint">导出 JSON 可保存到项目里作为团队默认值；导入会覆盖当前配置。</div>
          <div class="btn-row">
            <el-button type="primary" plain @click="settings.downloadConfig()">导出配置</el-button>
            <el-button @click="triggerImport">导入配置</el-button>
          </div>
          <input ref="fileInput" type="file" accept="application/json,.json" hidden @change="onFileChange" />
          <div v-if="importMessage" class="import-msg" :class="{ error: !importOk }">{{ importMessage }}</div>

          <div class="fs-subtitle">当前配置</div>
          <pre class="config-preview">{{ settings.exportConfig() }}</pre>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import * as icons from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useSettingsStore } from '@/store/modules/settings'
import {
  MODULE_REGISTRY,
  WIDGET_SPANS,
  LAYOUTS,
  SIDEBAR_LAYOUTS,
  SIDEBAR_THEMES,
  TAGS_STYLES,
  CONTENT_WIDTHS,
  MODES,
  DENSITIES,
  MOTIONS,
  RADIUSES,
  PALETTES,
  FONTS,
  SKINS,
  SCHEMES
} from '@/config/framework'

const props = defineProps({
  /** 当前 Tab，支持 v-model:tab；外部可通过路由 query 直接定位到某一组 */
  tab: { type: String, default: 'modules' }
})
const emit = defineEmits(['update:tab'])

const settings = useSettingsStore()

const activeTab = computed({
  get: () => props.tab,
  set: (v) => emit('update:tab', v)
})

const draggingId = ref('')
const fileInput = ref()
const importMessage = ref('')
const importOk = ref(true)

const modules = MODULE_REGISTRY
const spans = WIDGET_SPANS
const layouts = LAYOUTS
const contentWidths = CONTENT_WIDTHS
const sidebarThemes = SIDEBAR_THEMES
const tagsStyles = TAGS_STYLES
const hasSidebar = computed(() => SIDEBAR_LAYOUTS.includes(settings.config.layout))
const modes = MODES
const densities = DENSITIES
const motions = MOTIONS
const radiuses = RADIUSES
const palettes = PALETTES
const fonts = FONTS
const skins = SKINS
const schemes = SCHEMES
const quickColors = ['#9d2235', '#0f6fe0', '#4f7a52', '#b8562f', '#7d6b93', '#4e7d78', '#2f6b5b', '#b09572']

function meta(id) {
  return modules.find((m) => m.id === id) || {}
}

function icon(name) {
  const key =
    String(name || 'Menu')
      .charAt(0)
      .toUpperCase() + String(name || 'Menu').slice(1)
  return icons[key] || icons.Menu
}

function dotStyle(p) {
  const [a, b, c] = p.swatch
  return `linear-gradient(90deg, ${a} 0 33.4%, ${b} 33.4% 66.7%, ${c} 66.7% 100%)`
}

function isFirst(id) {
  return settings.config.modules[0]?.id === id
}
function isLast(id) {
  return settings.config.modules[settings.config.modules.length - 1]?.id === id
}

function onDragStart(id) {
  draggingId.value = id
}
function onDrop(id) {
  if (draggingId.value && draggingId.value !== id) settings.moveModule(draggingId.value, id)
  draggingId.value = ''
}

function onColorInput(event) {
  settings.setPrimary(event.target.value)
}

function onRandomize() {
  settings.randomize()
  ElMessage.success('已生成一组随机搭配')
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

function triggerImport() {
  fileInput.value && fileInput.value.click()
}

async function onFileChange(event) {
  const file = event.target.files && event.target.files[0]
  if (!file) return
  try {
    const ok = settings.importConfig(await file.text())
    importOk.value = ok
    importMessage.value = ok ? '配置已导入并立即生效' : '导入失败：JSON 内容不是有效配置'
    if (ok) ElMessage.success('配置已导入')
  } catch (e) {
    importOk.value = false
    importMessage.value = '导入失败：无法读取文件'
  }
  event.target.value = ''
}
</script>

<style scoped>
.fs-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.fs-tabs {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.fs-tabs :deep(.el-tabs__header) {
  margin: 0;
  padding: 0 12px;
  flex-shrink: 0;
}
.fs-tabs :deep(.el-tabs__nav-wrap) {
  padding: 0;
}
.fs-tabs :deep(.el-tabs__item) {
  padding: 0 4px;
  font-size: calc(12.5px * var(--ui-font-scale));
}
.fs-tabs :deep(.el-tabs__content) {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0 14px 20px;
}
.fs-tabs :deep(.el-tab-pane) {
  height: 100%;
}
.fs-section {
  padding-top: 12px;
}

.fs-subtitle {
  margin: 16px 0 9px;
  font-size: calc(12.5px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.fs-subtitle:first-child {
  margin-top: 2px;
}
.fs-unit {
  margin-left: 6px;
  font-weight: 400;
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}
.fs-hint {
  padding: 9px 11px;
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface-2);
  color: var(--retire-text-2);
  font-size: calc(11.5px * var(--ui-font-scale));
  line-height: 1.6;
}
.fs-hint-tight {
  margin-top: 12px;
}

/* 模块列表：原生拖拽 + 上下按钮兜底 */
.module-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}
.module-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 7px;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  transition:
    border-color 0.18s var(--retire-ease),
    opacity 0.18s var(--retire-ease);
}
.module-row:hover {
  border-color: var(--retire-hover-edge);
}
.module-row.off {
  opacity: 0.55;
}
.module-row.dragging {
  border-color: var(--retire-primary);
  box-shadow: 0 0 0 2px rgb(var(--retire-glow-rgb) / 0.12);
}
.drag-handle {
  color: var(--retire-text-3);
  cursor: grab;
  display: flex;
}
.module-main {
  flex: 1;
  min-width: 0;
}
.module-name {
  font-size: calc(12.5px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.module-desc {
  margin-top: 2px;
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.span-select {
  width: 76px;
  flex-shrink: 0;
}
.move-btns {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}
.move-btns button {
  width: 18px;
  height: 15px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--retire-text-3);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.move-btns button:hover:not(:disabled) {
  color: var(--retire-primary);
}
.move-btns button:disabled {
  opacity: 0.3;
  cursor: default;
}

/* 布局缩略图：三条不同位置的色块，一眼分辨壳层 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.choice-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 10px;
  text-align: left;
  cursor: pointer;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  transition:
    border-color 0.18s var(--retire-ease),
    background-color 0.18s var(--retire-ease);
}
.choice-card:hover {
  border-color: var(--retire-hover-edge);
  background: var(--retire-surface-2);
}
.choice-card.active {
  border-color: var(--retire-primary);
  background: var(--retire-primary-light);
}
.choice-name {
  font-size: calc(12px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.choice-desc {
  font-size: calc(10.5px * var(--ui-font-scale));
  line-height: 1.5;
  color: var(--retire-text-3);
}
.layout-visual {
  width: 100%;
  height: 34px;
  display: flex;
  gap: 3px;
  padding: 4px;
  border-radius: 5px;
  background: var(--retire-surface-2);
  border: 1px solid var(--retire-border);
}
.layout-visual i {
  display: block;
  background: rgb(var(--retire-glow-rgb) / 0.38);
  border-radius: 2px;
}
.layout-visual[data-shape='top'] {
  flex-direction: column;
}
.layout-visual[data-shape='top'] i:first-child {
  height: 8px;
  width: 100%;
}
.layout-visual[data-shape='top'] i:last-child {
  flex: 1;
}
.layout-visual[data-shape='sidebar'] i:first-child {
  width: 12px;
  height: 100%;
}
.layout-visual[data-shape='sidebar'] i:last-child {
  flex: 1;
}
.layout-visual[data-shape='rail'] i:first-child {
  width: 6px;
  height: 100%;
}
.layout-visual[data-shape='rail'] i:last-child {
  flex: 1;
}
.layout-visual[data-shape='hybrid'] {
  flex-wrap: wrap;
}
.layout-visual[data-shape='hybrid'] i:first-child {
  height: 7px;
  width: 100%;
}
.layout-visual[data-shape='hybrid'] i:nth-child(2) {
  width: 12px;
  height: calc(100% - 10px);
}
.layout-visual[data-shape='hybrid'] i:last-child {
  flex: 1;
  height: calc(100% - 10px);
}
/* 一级顶栏 + 二级侧栏：顶栏分段（一级模块切换），侧栏略窄 */
.layout-visual[data-shape='mix'] {
  flex-wrap: wrap;
}
.layout-visual[data-shape='mix'] i:first-child {
  height: 7px;
  width: 100%;
  background: linear-gradient(
    90deg,
    rgb(var(--retire-glow-rgb) / 0.55) 0 46%,
    rgb(var(--retire-glow-rgb) / 0.24) 46% 100%
  );
}
.layout-visual[data-shape='mix'] i:nth-child(2) {
  width: 10px;
  height: calc(100% - 10px);
}
.layout-visual[data-shape='mix'] i:last-child {
  flex: 1;
  height: calc(100% - 10px);
}
/* 沉浸内容：只剩一整块内容 */
.layout-visual[data-shape='focus'] {
  padding: 5px;
}
.layout-visual[data-shape='focus'] i:first-child,
.layout-visual[data-shape='focus'] i:nth-child(2) {
  display: none;
}
.layout-visual[data-shape='focus'] i:last-child {
  flex: 1;
  width: 100%;
  border-radius: 4px;
}
/* 悬浮壳层：顶栏浮起，四周留白 */
.layout-visual[data-shape='float'] {
  flex-direction: column;
  gap: 5px;
  padding: 6px;
}
.layout-visual[data-shape='float'] i:first-child {
  height: 7px;
  width: 100%;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgb(0 0 0 / 0.18);
}
.layout-visual[data-shape='float'] i:nth-child(2) {
  display: none;
}
.layout-visual[data-shape='float'] i:last-child {
  flex: 1;
  width: 100%;
  background: rgb(var(--retire-glow-rgb) / 0.18);
}
/* 居中容器：顶栏通栏，内容收窄居中 */
.layout-visual[data-shape='boxed'] {
  flex-direction: column;
  gap: 5px;
}
.layout-visual[data-shape='boxed'] i:first-child {
  height: 7px;
  width: 100%;
}
.layout-visual[data-shape='boxed'] i:nth-child(2) {
  display: none;
}
.layout-visual[data-shape='boxed'] i:last-child {
  flex: 1;
  width: 62%;
  margin-inline: auto;
}

/* 内容区宽度：四档小按钮 */
.mini-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin-top: 9px;
}
.mini-grid-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.mini-grid-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.mini-opt {
  padding: 7px 2px;
  cursor: pointer;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  color: var(--retire-text-2);
  font-size: calc(10.5px * var(--ui-font-scale));
  white-space: nowrap;
}
.mini-opt:hover {
  border-color: var(--retire-hover-edge);
  background: var(--retire-surface-2);
}
.mini-opt.active {
  border-color: var(--retire-primary);
  background: var(--retire-primary-light);
  color: var(--retire-primary-dark);
  font-weight: 600;
}
.slider-row.muted {
  opacity: 0.5;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  margin-bottom: 6px;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-2);
}

/* 主题选项 */
.scheme-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}
.scheme-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 9px 4px;
  cursor: pointer;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  color: var(--retire-text-2);
  font-size: calc(11px * var(--ui-font-scale));
}
.scheme-card:hover {
  border-color: var(--retire-hover-edge);
}
.scheme-card.active {
  border-color: var(--retire-primary);
  background: var(--retire-primary-light);
  color: var(--retire-primary-dark);
  font-weight: 600;
}
.scheme-card .el-icon {
  font-size: 18px;
}

/* 调色盘：三段分组，标题左、说明右，版式与顶栏浮层一致 */
.pal-group {
  margin-top: 16px;
}
.pal-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 9px;
}
.pal-title {
  font-size: calc(13px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.pal-sub {
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}

.opt-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 7px;
}
.opt {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 8px 3px 6px;
  cursor: pointer;
  border: 1px solid var(--retire-border);
  border-radius: 9px;
  background: var(--retire-surface);
  transition:
    border-color 0.18s var(--retire-ease),
    background-color 0.18s var(--retire-ease),
    box-shadow 0.18s var(--retire-ease);
}
.opt:hover {
  border-color: var(--retire-hover-edge);
  background: var(--retire-surface-2);
}
.opt:focus-visible {
  outline: 2px solid var(--retire-primary);
  outline-offset: 1px;
}
.opt.active {
  border-color: var(--retire-primary);
  background: var(--retire-primary-light);
  box-shadow: 0 0 0 2px rgb(var(--retire-glow-rgb) / 0.12);
}
.opt-name {
  font-size: calc(10px * var(--ui-font-scale));
  color: var(--retire-text-2);
  white-space: nowrap;
}
.opt.active .opt-name {
  color: var(--retire-primary-dark);
  font-weight: 600;
}
.dot {
  width: 76%;
  height: 30px;
  border-radius: 6px;
  box-shadow: inset 0 0 0 1px rgba(23, 32, 56, 0.1);
}
.font-sample {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 30px;
  font-size: calc(15px * var(--ui-font-scale));
  font-weight: 500;
  line-height: 1.2;
  color: var(--retire-text-1);
}
.skin-sample {
  width: 76%;
  height: 30px;
  border: 1px solid var(--retire-border-strong);
  background: var(--retire-surface-2);
}
.skin-sample[data-s='plain'] {
  border-radius: 5px;
}
.skin-sample[data-s='tech'] {
  border-radius: 1px;
  box-shadow: 0 0 0 1px rgb(var(--retire-glow-rgb) / 0.3);
}
.skin-sample[data-s='organic'] {
  border-radius: 10px;
  background-image: radial-gradient(62% 62% at 30% 26%, rgb(var(--retire-glow-rgb) / 0.24), transparent 70%);
}
.skin-sample[data-s='literati'] {
  border-radius: 0;
  border-color: var(--retire-text-3);
  box-shadow: inset 0 0 0 2px var(--retire-surface);
}

.primary-editor {
  display: flex;
  align-items: center;
  gap: 8px;
}
.color-input {
  width: 34px;
  height: 30px;
  padding: 2px;
  flex-shrink: 0;
  border: 1px solid var(--retire-border-strong);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
  cursor: pointer;
}
.swatches {
  display: flex;
  gap: 6px;
  margin-top: 9px;
}
.swatch {
  width: 22px;
  height: 22px;
  border: 2px solid var(--retire-surface);
  border-radius: 50%;
  cursor: pointer;
  box-shadow: 0 0 0 1px var(--retire-border-strong);
}
.swatch:hover {
  transform: scale(1.12);
}

/* 排版 */
.slider-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 12px;
}
.slider-label {
  width: 58px;
  flex-shrink: 0;
  font-size: calc(11.5px * var(--ui-font-scale));
  color: var(--retire-text-2);
}
.slider {
  flex: 1;
}
.slider-value {
  width: 38px;
  text-align: right;
  font-size: calc(11px * var(--ui-font-scale));
  color: var(--retire-text-3);
}

/* 高级 */
.btn-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}
.import-msg {
  margin-top: 6px;
  font-size: calc(11.5px * var(--ui-font-scale));
  color: var(--el-color-success);
}
.import-msg.error {
  color: var(--el-color-danger);
}
.config-preview {
  margin: 0;
  padding: 12px;
  max-height: 240px;
  overflow: auto;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface-2);
  color: var(--retire-text-2);
  font-size: 10.5px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
