<template>
  <teleport to="body">
    <!-- 收起态：右下角圆形浮球，可拖动；关闭面板后也保留，作为再次打开的入口 -->
    <button
      v-if="!fw.visible || fw.minimized"
      ref="ballRef"
      type="button"
      class="fw-launcher"
      :class="{ 'is-dragging': ballDragging }"
      :style="ballStyle"
      title="展开框架调节（可拖动）"
      aria-label="展开框架调节"
      @pointerdown="onBallPointerDown"
      @click="onBallClick"
    >
      <el-icon><Setting /></el-icon>
    </button>

    <!-- 展开态：可拖动的悬浮窗，浮在页面之上，调节即时作用于当前页面 -->
    <section
      v-if="fw.visible && !fw.minimized"
      ref="winRef"
      class="fw-window"
      :class="{ 'is-closing': closing, 'is-expanding': spreading }"
      :style="windowStyle"
      role="dialog"
      aria-label="框架调节悬浮窗"
    >
      <span class="fw-accent" aria-hidden="true"></span>
      <header class="fw-head" @pointerdown="onDragStart">
        <span class="fw-grip" aria-hidden="true"
          ><el-icon><Rank /></el-icon
        ></span>
        <span class="fw-title">框架调节</span>
        <span class="fw-badge">实时生效</span>
        <span class="fw-head-space"></span>
        <button
          type="button"
          class="fw-icon-btn fw-magic"
          :class="{ spinning: magicSpin }"
          title="随机搭配"
          @pointerdown.stop
          @click="onRandomize"
        >
          <el-icon><MagicStick /></el-icon>
        </button>
        <button type="button" class="fw-icon-btn" title="恢复默认" @pointerdown.stop @click="onReset">
          <el-icon><RefreshLeft /></el-icon>
        </button>
        <button type="button" class="fw-icon-btn" title="收起" @pointerdown.stop @click="onMinimize">
          <el-icon><Minus /></el-icon>
        </button>
        <button type="button" class="fw-icon-btn fw-close" title="关闭" @pointerdown.stop @click="onClose">
          <el-icon><Close /></el-icon>
        </button>
      </header>

      <div class="fw-sub">
        <el-tag v-if="settings.activeScheme" size="small" effect="plain">{{ settings.activeScheme.name }}</el-tag>
        <el-tag v-else size="small" effect="plain" type="info">自定义组合</el-tag>
        <span class="fw-summary">{{ settings.summary }}</span>
      </div>

      <div class="fw-body">
        <SettingsPanel :tab="fw.tab" @update:tab="onTabChange" />
      </div>

      <footer class="fw-foot">
        <span class="fw-foot-tip"><i class="fw-pulse-dot"></i>改动自动保存</span>
        <span class="fw-foot-actions">
          <el-button type="primary" size="small" :loading="ejecting" @click="onEject">导出成品</el-button>
          <el-button link type="primary" size="small" @click="openFullPage">完整页</el-button>
        </span>
      </footer>
    </section>
  </teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Close, MagicStick, Minus, Rank, RefreshLeft, Setting } from '@element-plus/icons-vue'
import { useFloatWindowStore } from '@/store/modules/floatWindow'
import { useSettingsStore } from '@/store/modules/settings'
import { useEject } from '@/generator/useEject'
import SettingsPanel from './SettingsPanel.vue'

defineOptions({ name: 'FloatingSettings' })

const fw = useFloatWindowStore()
const settings = useSettingsStore()
const router = useRouter()
const winRef = ref(null)
const magicSpin = ref(false)
const { ejecting, eject } = useEject()
let spinTimer = null
/** 收起/关闭前的退场状态：由 JS 计时收尾，避免动画事件缺失时窗口残留 */
const closing = ref(false)
let leaveTimer = null
/** 展开状态：从浮球位置扩散开的那一小段时间 */
const spreading = ref(false)
let spreadTimer = null

function leaveThen(fn) {
  if (closing.value) return
  closing.value = true
  clearTimeout(leaveTimer)
  leaveTimer = setTimeout(() => {
    closing.value = false
    fn()
  }, 420)
}
function onMinimize() {
  leaveThen(() => fw.minimize())
}
function onClose() {
  leaveThen(() => fw.close())
}

/* ---------- 浮球 ⇄ 浮窗 的形变 ---------- */
const BALL_SIZE = 58
const BALL_EDGE = 22
const BALL_MARGIN = 8

function startSpread() {
  spreading.value = true
  clearTimeout(spreadTimer)
  spreadTimer = setTimeout(() => {
    spreading.value = false
  }, 560)
}

/* ---------- 浮球拖动 ---------- */
const ballRef = ref(null)
const ballPos = ref({ x: 0, y: 0 })
const ballDragging = ref(false)
const ballStyle = computed(() => ({ left: ballPos.value.x + 'px', top: ballPos.value.y + 'px' }))
let ballDrag = null
let ballMoved = false
let suppressBallClick = false

function clampBall(pos) {
  return {
    x: Math.min(Math.max(BALL_MARGIN, pos.x), Math.max(BALL_MARGIN, window.innerWidth - BALL_SIZE - BALL_MARGIN)),
    y: Math.min(Math.max(BALL_MARGIN, pos.y), Math.max(BALL_MARGIN, window.innerHeight - BALL_SIZE - BALL_MARGIN))
  }
}

function syncBall() {
  const base =
    fw.ballX !== null && fw.ballY !== null
      ? { x: fw.ballX, y: fw.ballY }
      : { x: window.innerWidth - BALL_EDGE - BALL_SIZE, y: window.innerHeight - BALL_EDGE - BALL_SIZE }
  const pos = clampBall(base)
  if (pos.x !== ballPos.value.x || pos.y !== ballPos.value.y) ballPos.value = pos
}

function onBallPointerDown(e) {
  if (e.button !== 0) return
  ballMoved = false
  const rect = ballRef.value?.getBoundingClientRect()
  const origin = rect ? { x: rect.left, y: rect.top } : { ...ballPos.value }
  ballDrag = { sx: e.clientX, sy: e.clientY, ox: origin.x, oy: origin.y }
  window.addEventListener('pointermove', onBallPointerMove)
  window.addEventListener('pointerup', onBallPointerUp, { once: true })
}

function onBallPointerMove(e) {
  if (!ballDrag) return
  const dx = e.clientX - ballDrag.sx
  const dy = e.clientY - ballDrag.sy
  if (!ballMoved && Math.abs(dx) + Math.abs(dy) < 4) return
  ballMoved = true
  ballDragging.value = true
  ballPos.value = clampBall({ x: ballDrag.ox + dx, y: ballDrag.oy + dy })
}

function onBallPointerUp() {
  window.removeEventListener('pointermove', onBallPointerMove)
  if (ballDrag && ballMoved) {
    fw.setBallPosition(ballPos.value.x, ballPos.value.y)
    // 拖动结束后浏览器还会补一个 click，这里吞掉它，避免误触展开
    suppressBallClick = true
    setTimeout(() => {
      suppressBallClick = false
    }, 0)
  }
  ballDrag = null
  ballDragging.value = false
}

function onBallClick() {
  if (suppressBallClick) {
    suppressBallClick = false
    return
  }
  fw.open()
}

/** 让「缩到最小时」的窗口中心正好落在浮球圆心：位移量交给 CSS 变量 */
const originStyle = computed(() => {
  const left = parseFloat(winStyle.value.left)
  const top = parseFloat(winStyle.value.top)
  if (!Number.isFinite(left) || !Number.isFinite(top)) return {}
  const bx = ballPos.value.x + BALL_SIZE / 2
  const by = ballPos.value.y + BALL_SIZE / 2
  const cx = left + SIZE / 2
  const cy = top + SIZE / 2
  return {
    '--fw-dx': `${Math.round(bx - cx)}px`,
    '--fw-dy': `${Math.round(by - cy)}px`
  }
})

/** 近正方形浮窗：宽高同源，由 CSS 的 --fw-size 统一控制 */
const SIZE = 480
const MARGIN = 14
const winStyle = ref({ left: '0px', top: '0px' })

/** 默认停靠在右侧中部；有历史坐标时用历史坐标 */
function defaultPos() {
  if (fw.x !== null && fw.y !== null) return { x: fw.x, y: fw.y }
  return {
    x: Math.max(MARGIN, window.innerWidth - SIZE - 24),
    y: Math.max(MARGIN, Math.round((window.innerHeight - SIZE) / 2))
  }
}

function clamp(pos) {
  const w = winRef.value?.offsetWidth || SIZE
  const h = winRef.value?.offsetHeight || SIZE
  return {
    x: Math.min(Math.max(MARGIN, pos.x), Math.max(MARGIN, window.innerWidth - w - MARGIN)),
    y: Math.min(Math.max(MARGIN, pos.y), Math.max(MARGIN, window.innerHeight - h - MARGIN))
  }
}

function syncPos() {
  const pos = clamp(defaultPos())
  winStyle.value = { left: pos.x + 'px', top: pos.y + 'px' }
}

const windowStyle = computed(() => [winStyle.value, originStyle.value])

/* ---------- 拖动（Pointer Events，鼠标/触屏通用） ---------- */
let drag = null
function onDragStart(e) {
  if (e.button !== 0 || e.target.closest('button')) return
  const pos = defaultPos()
  drag = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y }
  window.addEventListener('pointermove', onDragMove)
  window.addEventListener('pointerup', onDragEnd, { once: true })
}
function onDragMove(e) {
  if (!drag) return
  const pos = clamp({ x: drag.ox + e.clientX - drag.sx, y: drag.oy + e.clientY - drag.sy })
  winStyle.value = { left: pos.x + 'px', top: pos.y + 'px' }
}
function onDragEnd() {
  window.removeEventListener('pointermove', onDragMove)
  if (!drag) return
  const left = parseFloat(winStyle.value.left)
  const top = parseFloat(winStyle.value.top)
  fw.setPosition(left, top)
  drag = null
}

function onResize() {
  syncBall()
  if (fw.visible && !fw.minimized) syncPos()
}

/** 走 store action，确保 Tab 切换也写盘（v-model 直接赋值不会触发 persist） */
function onTabChange(tab) {
  fw.setTab(tab)
}

function onRandomize() {
  settings.randomize()
  magicSpin.value = false
  clearTimeout(spinTimer)
  // 下一帧再置位，保证连续点击也能重新触发动画
  nextTick(() => {
    magicSpin.value = true
  })
  spinTimer = setTimeout(() => {
    magicSpin.value = false
  }, 720)
  ElMessage.success('已生成一组随机搭配')
}

async function onReset() {
  try {
    await ElMessageBox.confirm('恢复默认会清掉当前所有主题、布局与模块编排，确定继续吗？', '恢复默认', {
      type: 'warning',
      confirmButtonText: '恢复默认',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  settings.reset()
  ElMessage.success('已恢复默认配置')
}

async function onEject() {
  await eject(settings.config)
}

function openFullPage() {
  fw.close()
  router.push({ path: '/framework/tune', query: { tab: fw.tab } }).catch(() => {})
}

watch(
  () => fw.visible,
  (v) => {
    if (v && !fw.minimized) {
      syncPos()
      startSpread()
    }
  }
)
watch(
  () => fw.minimized,
  (v) => {
    if (!v) {
      syncPos()
      // 等窗口挂载后再打开展开态，保证形变从浮球位置开始
      nextTick(startSpread)
    }
  }
)

onMounted(() => {
  syncBall()
  syncPos()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  clearTimeout(spinTimer)
  clearTimeout(leaveTimer)
  clearTimeout(spreadTimer)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('pointermove', onDragMove)
  window.removeEventListener('pointermove', onBallPointerMove)
})
</script>

<style scoped>
/* 悬浮窗跟随主题变量；霓虹光晕、流光与弹性入场只作用于浮层本身，不干涉页面内容 */
.fw-window {
  /* 宽高同源：外框接近正方形，内容区自适应滚动 */
  --fw-size: 480px;
  /* 收缩/展开的起止比例：浮球 58px 相对窗口宽度 */
  --fw-from-scale: 0.1208;
  --fw-dx: 0px;
  --fw-dy: 0px;
  position: fixed;
  z-index: 2500;
  display: flex;
  flex-direction: column;
  width: var(--fw-size);
  height: var(--fw-size);
  max-width: calc(100vw - 24px);
  max-height: calc(100vh - 24px);
  /* 方形圆角 + 半透明毛玻璃 */
  border: 1px solid color-mix(in srgb, var(--retire-border) 45%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, var(--retire-surface) 68%, transparent);
  -webkit-backdrop-filter: blur(16px) saturate(1.35);
  backdrop-filter: blur(16px) saturate(1.35);
  box-shadow:
    0 22px 60px rgb(0 0 0 / 26%),
    inset 0 1px 0 rgb(255 255 255 / 14%);
  overflow: hidden;
  isolation: isolate;
  transform-origin: 50% 50%;
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
/* 右上角缓慢游走的极光球，给静态面板一点“呼吸感” */
.fw-window::before {
  content: '';
  position: absolute;
  top: -160px;
  right: -120px;
  width: 260px;
  height: 260px;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(var(--retire-glow-rgb) / 16%), transparent 68%);
  filter: blur(18px);
  pointer-events: none;
  z-index: 0;
  animation: fw-orb 9s ease-in-out infinite alternate;
}
.fw-head,
.fw-sub,
.fw-body,
.fw-foot {
  position: relative;
  z-index: 1;
}

/* 形变时的“球体表皮”：展开时先在窗口上裹一层球面，再迅速褪去；收起时反过来裹上 */
.fw-window::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  background:
    radial-gradient(circle at 32% 24%, rgb(255 255 255 / 58%) 0%, rgb(255 255 255 / 10%) 30%, transparent 52%),
    radial-gradient(circle at 72% 92%, rgb(0 0 0 / 18%), transparent 62%),
    linear-gradient(
      155deg,
      color-mix(in srgb, var(--retire-primary) 84%, #fff) 0%,
      var(--retire-primary) 52%,
      color-mix(in srgb, var(--retire-primary) 74%, #0b1520) 100%
    );
}
/* 展开：从浮球圆心扩散 */
.fw-window.is-expanding {
  animation: fw-spread 0.52s cubic-bezier(0.3, 0.08, 0.2, 1);
}
.fw-window.is-expanding::after {
  animation: fw-skin-out 0.52s ease-out both;
}
/* 收起：整窗缩回浮球圆心 */
.fw-window.is-closing {
  animation: fw-collapse 0.4s cubic-bezier(0.6, 0.05, 0.3, 1) forwards;
  pointer-events: none;
}
.fw-window.is-closing::after {
  animation: fw-skin-in 0.4s ease-in both;
}

/* 顶部能量流光线：浅色主题下也能一眼看到浮层的“活”感 */
.fw-accent {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  z-index: 3;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, var(--retire-primary), var(--retire-primary-light), transparent);
  background-size: 200% 100%;
  box-shadow: 0 0 8px rgb(var(--retire-glow-rgb) / 35%);
  animation: fw-accent-flow 3.2s linear infinite;
}

.fw-head {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 8px 8px 10px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(
    100deg,
    color-mix(in srgb, var(--retire-surface-2) 52%, transparent) 0%,
    rgb(var(--retire-glow-rgb) / 10%) 50%,
    color-mix(in srgb, var(--retire-surface-2) 52%, transparent) 100%
  );
  background-size: 200% 100%;
  animation: fw-head-flow 9s linear infinite;
  border-bottom: 1px solid var(--retire-border);
  cursor: grab;
  user-select: none;
  touch-action: none;
}
/* 标题栏扫光 */
.fw-head::after {
  content: '';
  position: absolute;
  top: 0;
  left: -35%;
  width: 35%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 24%), transparent);
  transform: skewX(-20deg);
  pointer-events: none;
  animation: fw-sweep 5.5s ease-in-out infinite;
}
.fw-head:active {
  cursor: grabbing;
}
.fw-grip {
  color: var(--retire-primary);
  display: flex;
  opacity: 0.75;
  transition: transform 0.3s var(--retire-ease);
}
.fw-head:hover .fw-grip {
  transform: rotate(-18deg) scale(1.08);
}
.fw-title {
  font-size: calc(13px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
  letter-spacing: 0.3px;
  text-shadow: 0 0 12px rgb(var(--retire-glow-rgb) / 25%);
}
.fw-title::before {
  content: '✦';
  display: inline-block;
  margin-right: 5px;
  color: var(--retire-primary);
  font-size: 11px;
  animation: fw-twinkle 3s ease-in-out infinite;
}
.fw-badge {
  position: relative;
  overflow: hidden;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 10px;
  color: var(--retire-primary);
  background: rgb(var(--retire-glow-rgb) / 10%);
  border: 1px solid rgb(var(--retire-glow-rgb) / 18%);
  box-shadow:
    inset 0 0 8px rgb(var(--retire-glow-rgb) / 10%),
    0 0 8px rgb(var(--retire-glow-rgb) / 8%);
}
.fw-badge::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgb(var(--retire-glow-rgb) / 38%), transparent);
  animation: fw-shimmer 2.8s ease-in-out infinite;
}
.fw-head-space {
  flex: 1;
}
.fw-icon-btn {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--retire-text-2);
  cursor: pointer;
  transition:
    transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1),
    background-color 0.2s,
    color 0.2s,
    box-shadow 0.2s;
}
.fw-icon-btn:hover {
  transform: translateY(-2px) scale(1.12);
  background: rgb(var(--retire-glow-rgb) / 12%);
  color: var(--retire-primary);
  box-shadow: 0 0 10px rgb(var(--retire-glow-rgb) / 16%);
}
.fw-icon-btn:active {
  transform: scale(0.9);
}
.fw-close:hover {
  color: var(--el-color-danger);
  background: rgb(245 108 108 / 12%);
  box-shadow: 0 0 14px rgb(245 108 108 / 18%);
}
.fw-magic .el-icon {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fw-magic:hover .el-icon {
  transform: rotate(18deg);
}
.fw-magic.spinning .el-icon {
  animation: fw-spin 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.fw-sub {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px 4px;
  background: linear-gradient(90deg, rgb(var(--retire-glow-rgb) / 5%), transparent);
}
.fw-summary {
  min-width: 0;
  flex: 1;
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fw-body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  background: radial-gradient(circle at 100% 0%, rgb(var(--retire-glow-rgb) / 8%), transparent 44%);
}
/* 选项卡：去掉硬底边线，改用柔化胶囊选中态 */
.fw-body :deep(.el-tabs__header) {
  border-bottom: 1px solid color-mix(in srgb, var(--retire-border) 40%, transparent);
}
.fw-body :deep(.el-tabs__item) {
  padding: 7px 10px !important;
  margin-right: 2px !important;
  border-radius: 9px;
  transition:
    background-color 0.2s,
    color 0.2s;
}
.fw-body :deep(.el-tabs__item:hover) {
  background: color-mix(in srgb, var(--retire-surface-2) 60%, transparent);
}
.fw-body :deep(.el-tabs__item.is-active) {
  background: color-mix(in srgb, var(--retire-primary) 12%, transparent);
  color: var(--retire-primary);
}
.fw-body :deep(.el-tabs__active-bar) {
  display: none;
}
/* 面板内元素柔化：半透明 + 大圆角 + 柔边框，让内容区不再"方"（仅悬浮窗生效） */
.fw-body :deep(.choice-card),
.fw-body :deep(.switch-row),
.fw-body :deep(.scheme-card),
.fw-body :deep(.module-row),
.fw-body :deep(.opt),
.fw-body :deep(.fs-hint),
.fw-body :deep(.layout-visual),
.fw-body :deep(.config-preview) {
  border-radius: 12px;
  border-color: color-mix(in srgb, var(--retire-border) 30%, transparent);
  background: color-mix(in srgb, var(--retire-surface) 55%, transparent);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition:
    transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1),
    border-color 0.18s var(--retire-ease),
    background-color 0.18s var(--retire-ease),
    box-shadow 0.18s var(--retire-ease);
}
.fw-body :deep(.choice-card:hover),
.fw-body :deep(.switch-row:hover),
.fw-body :deep(.scheme-card:hover),
.fw-body :deep(.module-row:hover),
.fw-body :deep(.opt:hover) {
  transform: translateY(-2px);
  background: color-mix(in srgb, var(--retire-surface) 72%, transparent);
  box-shadow:
    0 4px 16px rgb(0 0 0 / 8%),
    0 0 0 1px color-mix(in srgb, var(--retire-primary) 18%, transparent);
}
.fw-body :deep(.choice-card.active),
.fw-body :deep(.scheme-card.active),
.fw-body :deep(.opt.active) {
  background: color-mix(in srgb, var(--retire-primary-light) 70%, transparent);
  border-color: color-mix(in srgb, var(--retire-primary) 40%, transparent);
  box-shadow:
    0 4px 14px rgb(var(--retire-glow-rgb) / 14%),
    0 0 0 1.5px rgb(var(--retire-glow-rgb) / 22%);
}
/* 布局缩略图内部再柔一点 */
.fw-body :deep(.layout-visual) {
  border-radius: 8px;
}
.fw-body :deep(.layout-visual i) {
  border-radius: 3px;
}
/* 开关行内部圆角加大 */
.fw-body :deep(.switch-row) {
  padding: 9px 12px;
}
/* 分区标题加个柔光左边条，视觉更精致 */
.fw-body :deep(.fs-subtitle) {
  position: relative;
  padding-left: 9px;
}
.fw-body :deep(.fs-subtitle)::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 12px;
  border-radius: 2px;
  background: linear-gradient(
    180deg,
    var(--retire-primary),
    color-mix(in srgb, var(--retire-primary) 40%, transparent)
  );
}
.fw-foot {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 12px;
  border-top: 1px solid var(--retire-border);
  font-size: 10.5px;
  color: var(--retire-text-3);
}
.fw-foot-tip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.fw-foot-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
.fw-pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--retire-primary);
  animation: fw-pulse 2.2s ease-out infinite;
}

/* 收起态：圆形浮球（球面高光 + 呼吸光环），可拖动，点一下即展开 */
.fw-launcher {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 2500;
  width: 58px;
  height: 58px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  user-select: none;
  cursor: grab;
  border: 1px solid rgb(255 255 255 / 32%);
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 24%, rgb(255 255 255 / 58%) 0%, rgb(255 255 255 / 10%) 30%, transparent 52%),
    radial-gradient(circle at 72% 92%, rgb(0 0 0 / 18%), transparent 62%),
    linear-gradient(
      155deg,
      color-mix(in srgb, var(--retire-primary) 84%, #fff) 0%,
      var(--retire-primary) 52%,
      color-mix(in srgb, var(--retire-primary) 74%, #0b1520) 100%
    );
  -webkit-backdrop-filter: blur(12px) saturate(1.3);
  backdrop-filter: blur(12px) saturate(1.3);
  box-shadow:
    0 14px 28px rgb(0 0 0 / 26%),
    0 0 22px rgb(var(--retire-glow-rgb) / 18%),
    inset 0 2px 6px rgb(255 255 255 / 42%),
    inset 0 -8px 16px rgb(0 0 0 / 12%);
  color: #fff;
  font-size: 20px;
  text-shadow: 0 1px 4px rgb(0 0 0 / 22%);
  animation: fw-ball-in 0.14s ease-out;
  transition:
    transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.3s;
}
/* 拖动中：去掉过渡，跟手 */
.fw-launcher.is-dragging,
.fw-launcher.is-dragging:hover {
  cursor: grabbing;
  transform: scale(1.05);
  transition: none;
  box-shadow:
    0 18px 34px rgb(0 0 0 / 30%),
    0 0 30px rgb(var(--retire-glow-rgb) / 36%),
    inset 0 2px 8px rgb(255 255 255 / 50%);
}
/* 双层扩散光环 */
.fw-launcher::before,
.fw-launcher::after {
  content: '';
  position: absolute;
  inset: -6px;
  border: 1px solid rgb(var(--retire-glow-rgb) / 32%);
  border-radius: 50%;
  pointer-events: none;
  animation: fw-ring 2.8s ease-out infinite;
}
.fw-launcher::after {
  animation-delay: 1.4s;
}
.fw-launcher .el-icon {
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.fw-launcher:hover {
  transform: translateY(-3px) scale(1.06);
  box-shadow:
    0 18px 34px rgb(0 0 0 / 30%),
    0 0 34px rgb(var(--retire-glow-rgb) / 40%),
    inset 0 2px 8px rgb(255 255 255 / 54%),
    inset 0 -8px 16px rgb(0 0 0 / 10%);
}
.fw-launcher:hover .el-icon {
  transform: rotate(90deg) scale(1.08);
}
.fw-launcher:active {
  transform: scale(0.94);
}

/* 浮球出现：收缩动画最后一帧已是球体，这里只做极轻的落位，保证无缝衔接 */
@keyframes fw-ball-in {
  0% {
    opacity: 0.82;
    transform: scale(0.97);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes fw-ball-out {
  to {
    opacity: 0;
    transform: translate3d(0, 12px, 0) scale(0.7);
  }
}

/* 浮球圆心扩散 → 正方形浮窗 */
@keyframes fw-spread {
  0% {
    transform: translate(var(--fw-dx), var(--fw-dy)) scale(var(--fw-from-scale));
    border-radius: 50%;
  }
  55% {
    border-radius: 34px;
  }
  100% {
    transform: translate(0, 0) scale(1);
    border-radius: 14px;
  }
}
/* 正方形浮窗 → 收缩回浮球 */
@keyframes fw-collapse {
  0% {
    transform: translate(0, 0) scale(1);
    border-radius: 14px;
  }
  50% {
    border-radius: 42px;
  }
  100% {
    transform: translate(var(--fw-dx), var(--fw-dy)) scale(var(--fw-from-scale));
    border-radius: 50%;
  }
}
@keyframes fw-skin-out {
  0%,
  8% {
    opacity: 1;
  }
  30%,
  100% {
    opacity: 0;
  }
}
@keyframes fw-skin-in {
  0%,
  70% {
    opacity: 0;
  }
  92%,
  100% {
    opacity: 1;
  }
}
@keyframes fw-accent-flow {
  to {
    background-position: 200% 0;
  }
}
@keyframes fw-twinkle {
  0%,
  100% {
    transform: rotate(0deg) scale(1);
    opacity: 0.75;
  }
  50% {
    transform: rotate(180deg) scale(1.25);
    opacity: 1;
  }
}
@keyframes fw-head-flow {
  to {
    background-position: 200% 0;
  }
}
@keyframes fw-sweep {
  0%,
  55% {
    left: -35%;
  }
  90%,
  100% {
    left: 115%;
  }
}
@keyframes fw-shimmer {
  0% {
    transform: translateX(-120%);
  }
  60%,
  100% {
    transform: translateX(120%);
  }
}
@keyframes fw-orb {
  from {
    transform: translate(-20px, -10px) scale(0.9);
    opacity: 0.6;
  }
  to {
    transform: translate(24px, 18px) scale(1.18);
    opacity: 1;
  }
}
@keyframes fw-spin {
  to {
    transform: rotate(360deg) scale(1.15);
  }
}
@keyframes fw-pulse {
  0% {
    box-shadow: 0 0 0 0 rgb(var(--retire-glow-rgb) / 45%);
  }
  70% {
    box-shadow: 0 0 0 7px rgb(var(--retire-glow-rgb) / 0%);
  }
  100% {
    box-shadow: 0 0 0 0 rgb(var(--retire-glow-rgb) / 0%);
  }
}
@keyframes fw-ring {
  0% {
    opacity: 0.65;
    transform: scale(1);
  }
  80%,
  100% {
    opacity: 0;
    transform: scale(1.22);
  }
}

@media (max-width: 640px) {
  .fw-window {
    --fw-size: min(480px, calc(100vw - 20px));
    max-height: calc(100vh - 16px);
  }
}

/* 尊重系统「减少动态效果」设置：保留视觉层次，只关掉动画与过渡 */
@media (prefers-reduced-motion: reduce) {
  .fw-window,
  .fw-window::before,
  .fw-accent,
  .fw-title::before,
  .fw-head,
  .fw-head::after,
  .fw-badge::after,
  .fw-grip,
  .fw-icon-btn,
  .fw-magic .el-icon,
  .fw-pulse-dot,
  .fw-launcher,
  .fw-launcher::before,
  .fw-launcher::after,
  .fw-launcher .el-icon,
  .fw-window.is-closing,
  .fw-window.is-expanding,
  .fw-window::after,
  .fw-body :deep(.opt),
  .fw-body :deep(.choice-card),
  .fw-body :deep(.scheme-card),
  .fw-body :deep(.module-row) {
    animation: none !important;
    transition: none !important;
  }
}
</style>
