<template>
  <teleport to="body">
    <!-- 收起态：右下角小胶囊，点一下重新展开 -->
    <Transition name="fw-pop" appear>
      <button
        v-if="fw.visible && fw.minimized"
        type="button"
        class="fw-launcher"
        title="展开框架调节"
        @click="fw.expand()"
      >
        <el-icon><Setting /></el-icon>
        <span>调节</span>
      </button>
    </Transition>

    <!-- 展开态：可拖动的悬浮窗，浮在页面之上，调节即时作用于当前页面 -->
    <Transition name="fw-pop" appear>
      <section
        v-if="fw.visible && !fw.minimized"
        ref="winRef"
        class="fw-window"
        :style="windowStyle"
        role="dialog"
        aria-label="框架调节悬浮窗"
      >
        <span class="fw-accent" aria-hidden="true"></span>
        <header class="fw-head" @pointerdown="onDragStart">
          <span class="fw-grip" aria-hidden="true"><el-icon><Rank /></el-icon></span>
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
          <button type="button" class="fw-icon-btn" title="收起" @pointerdown.stop @click="fw.minimize()">
            <el-icon><Minus /></el-icon>
          </button>
          <button type="button" class="fw-icon-btn fw-close" title="关闭" @pointerdown.stop @click="fw.close()">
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
          <span class="fw-foot-tip"><i class="fw-pulse-dot"></i>改动自动保存 · 拖动标题栏可移动</span>
          <el-button link type="primary" size="small" @click="openFullPage">打开完整预览页</el-button>
        </footer>
      </section>
    </Transition>
  </teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Close, MagicStick, Minus, Rank, RefreshLeft, Setting } from '@element-plus/icons-vue'
import { useFloatWindowStore } from '@/store/modules/floatWindow'
import { useSettingsStore } from '@/store/modules/settings'
import SettingsPanel from './SettingsPanel.vue'

defineOptions({ name: 'FloatingSettings' })

const fw = useFloatWindowStore()
const settings = useSettingsStore()
const router = useRouter()
const winRef = ref(null)
const magicSpin = ref(false)
let spinTimer = null

const WIDTH = 372
const MARGIN = 16
const winStyle = ref({ width: WIDTH + 'px', left: '0px', top: '0px' })

/** 默认停靠在右侧中部；有历史坐标时用历史坐标 */
function defaultPos() {
  if (fw.x !== null && fw.y !== null) return { x: fw.x, y: fw.y }
  return {
    x: Math.max(MARGIN, window.innerWidth - WIDTH - 24),
    y: Math.max(MARGIN, Math.round((window.innerHeight - 560) / 2))
  }
}

function clamp(pos) {
  const w = winRef.value?.offsetWidth || WIDTH
  const h = winRef.value?.offsetHeight || 560
  return {
    x: Math.min(Math.max(MARGIN, pos.x), Math.max(MARGIN, window.innerWidth - w - MARGIN)),
    y: Math.min(Math.max(MARGIN, pos.y), Math.max(MARGIN, window.innerHeight - h - MARGIN))
  }
}

function syncPos() {
  const pos = clamp(defaultPos())
  winStyle.value = { width: WIDTH + 'px', left: pos.x + 'px', top: pos.y + 'px' }
}

const windowStyle = computed(() => winStyle.value)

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
  winStyle.value = { width: WIDTH + 'px', left: pos.x + 'px', top: pos.y + 'px' }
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
  nextTick(() => { magicSpin.value = true })
  spinTimer = setTimeout(() => { magicSpin.value = false }, 720)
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

function openFullPage() {
  fw.close()
  router.push({ path: '/framework/tune', query: { tab: fw.tab } }).catch(() => {})
}

watch(() => fw.visible, (v) => { if (v && !fw.minimized) syncPos() })
watch(() => fw.minimized, (v) => { if (!v) syncPos() })

onMounted(() => {
  syncPos()
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  clearTimeout(spinTimer)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('pointermove', onDragMove)
})
</script>

<style scoped>
/* 悬浮窗跟随主题变量；霓虹光晕、流光与弹性入场只作用于浮层本身，不干涉页面内容 */
.fw-window {
  position: fixed;
  z-index: 2500;
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 32px);
  /* 方形圆角 + 半透明毛玻璃 */
  border: 1px solid color-mix(in srgb, var(--retire-border) 45%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--retire-surface) 68%, transparent);
  -webkit-backdrop-filter: blur(16px) saturate(1.35);
  backdrop-filter: blur(16px) saturate(1.35);
  box-shadow:
    0 22px 60px rgb(0 0 0 / 26%),
    inset 0 1px 0 rgb(255 255 255 / 14%);
  overflow: hidden;
  isolation: isolate;
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
/* 右上角缓慢游走的极光球，给静态面板一点“呼吸感” */
.fw-window::before {
  content: '';
  position: absolute;
  top: -160px; right: -120px;
  width: 260px; height: 260px;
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
.fw-foot { position: relative; z-index: 1; }

/* 顶部能量流光线：浅色主题下也能一眼看到浮层的“活”感 */
.fw-accent {
  position: absolute;
  top: 0; left: 0; right: 0;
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
  display: flex; align-items: center; gap: 6px;
  padding: 8px 8px 8px 10px;
  position: relative;
  overflow: hidden;
  background: linear-gradient(100deg, color-mix(in srgb, var(--retire-surface-2) 52%, transparent) 0%, rgb(var(--retire-glow-rgb) / 10%) 50%, color-mix(in srgb, var(--retire-surface-2) 52%, transparent) 100%);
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
  top: 0; left: -35%;
  width: 35%; height: 100%;
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / 24%), transparent);
  transform: skewX(-20deg);
  pointer-events: none;
  animation: fw-sweep 5.5s ease-in-out infinite;
}
.fw-head:active { cursor: grabbing; }
.fw-grip { color: var(--retire-primary); display: flex; opacity: .75; transition: transform .3s var(--retire-ease); }
.fw-head:hover .fw-grip { transform: rotate(-18deg) scale(1.08); }
.fw-title {
  font-size: calc(13px * var(--ui-font-scale)); font-weight: 600; color: var(--retire-text-1);
  letter-spacing: .3px; text-shadow: 0 0 12px rgb(var(--retire-glow-rgb) / 25%);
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
  padding: 1px 6px; border-radius: 999px;
  font-size: 10px; color: var(--retire-primary);
  background: rgb(var(--retire-glow-rgb) / 10%);
  border: 1px solid rgb(var(--retire-glow-rgb) / 18%);
  box-shadow: inset 0 0 8px rgb(var(--retire-glow-rgb) / 10%), 0 0 8px rgb(var(--retire-glow-rgb) / 8%);
}
.fw-badge::after {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(90deg, transparent, rgb(var(--retire-glow-rgb) / 38%), transparent);
  animation: fw-shimmer 2.8s ease-in-out infinite;
}
.fw-head-space { flex: 1; }
.fw-icon-btn {
  width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 6px; background: transparent;
  color: var(--retire-text-2); cursor: pointer;
  transition: transform .22s cubic-bezier(.34, 1.56, .64, 1), background-color .2s, color .2s, box-shadow .2s;
}
.fw-icon-btn:hover {
  transform: translateY(-2px) scale(1.12);
  background: rgb(var(--retire-glow-rgb) / 12%);
  color: var(--retire-primary);
  box-shadow: 0 0 10px rgb(var(--retire-glow-rgb) / 16%);
}
.fw-icon-btn:active { transform: scale(.9); }
.fw-close:hover { color: var(--el-color-danger); background: rgb(245 108 108 / 12%); box-shadow: 0 0 14px rgb(245 108 108 / 18%); }
.fw-magic .el-icon { transition: transform .3s cubic-bezier(.34, 1.56, .64, 1); }
.fw-magic:hover .el-icon { transform: rotate(18deg); }
.fw-magic.spinning .el-icon { animation: fw-spin .7s cubic-bezier(.34, 1.56, .64, 1); }

.fw-sub {
  flex-shrink: 0;
  display: flex; align-items: center; gap: 8px;
  padding: 8px 12px 4px;
  background: linear-gradient(90deg, rgb(var(--retire-glow-rgb) / 5%), transparent);
}
.fw-summary {
  min-width: 0; flex: 1;
  font-size: calc(10.5px * var(--ui-font-scale)); color: var(--retire-text-3);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.fw-body {
  flex: 1; min-height: 0; height: min(62vh, 560px); overflow: hidden;
  background: radial-gradient(circle at 100% 0%, rgb(var(--retire-glow-rgb) / 8%), transparent 44%);
}
/* 选项卡：去掉硬底边线，改用柔化胶囊选中态 */
.fw-body :deep(.el-tabs__header) { border-bottom: 1px solid color-mix(in srgb, var(--retire-border) 40%, transparent); }
.fw-body :deep(.el-tabs__item) {
  padding: 7px 10px !important;
  margin-right: 2px !important;
  border-radius: 9px;
  transition: background-color .2s, color .2s;
}
.fw-body :deep(.el-tabs__item:hover) { background: color-mix(in srgb, var(--retire-surface-2) 60%, transparent); }
.fw-body :deep(.el-tabs__item.is-active) {
  background: color-mix(in srgb, var(--retire-primary) 12%, transparent);
  color: var(--retire-primary);
}
.fw-body :deep(.el-tabs__active-bar) { display: none; }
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
  transition: transform .22s cubic-bezier(.34, 1.56, .64, 1), border-color .18s var(--retire-ease),
    background-color .18s var(--retire-ease), box-shadow .18s var(--retire-ease);
}
.fw-body :deep(.choice-card:hover),
.fw-body :deep(.switch-row:hover),
.fw-body :deep(.scheme-card:hover),
.fw-body :deep(.module-row:hover),
.fw-body :deep(.opt:hover) {
  transform: translateY(-2px);
  background: color-mix(in srgb, var(--retire-surface) 72%, transparent);
  box-shadow: 0 4px 16px rgb(0 0 0 / 8%), 0 0 0 1px color-mix(in srgb, var(--retire-primary) 18%, transparent);
}
.fw-body :deep(.choice-card.active),
.fw-body :deep(.scheme-card.active),
.fw-body :deep(.opt.active) {
  background: color-mix(in srgb, var(--retire-primary-light) 70%, transparent);
  border-color: color-mix(in srgb, var(--retire-primary) 40%, transparent);
  box-shadow: 0 4px 14px rgb(var(--retire-glow-rgb) / 14%), 0 0 0 1.5px rgb(var(--retire-glow-rgb) / 22%);
}
/* 布局缩略图内部再柔一点 */
.fw-body :deep(.layout-visual) { border-radius: 8px; }
.fw-body :deep(.layout-visual i) { border-radius: 3px; }
/* 开关行内部圆角加大 */
.fw-body :deep(.switch-row) { padding: 9px 12px; }
/* 分区标题加个柔光左边条，视觉更精致 */
.fw-body :deep(.fs-subtitle) {
  position: relative;
  padding-left: 9px;
}
.fw-body :deep(.fs-subtitle)::before {
  content: '';
  position: absolute;
  left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 12px;
  border-radius: 2px;
  background: linear-gradient(180deg, var(--retire-primary), color-mix(in srgb, var(--retire-primary) 40%, transparent));
}
.fw-foot {
  flex-shrink: 0;
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 6px 12px; border-top: 1px solid var(--retire-border);
  font-size: 10.5px; color: var(--retire-text-3);
}
.fw-foot-tip { display: inline-flex; align-items: center; gap: 6px; }
.fw-pulse-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: var(--retire-primary);
  animation: fw-pulse 2.2s ease-out infinite;
}

.fw-launcher {
  position: fixed; right: 18px; bottom: 18px; z-index: 2500;
  display: inline-flex; align-items: center; gap: 7px;
  padding: 9px 14px;
  border: 1px solid rgb(var(--retire-border-rgb, 255 255 255) / 20%);
  border-radius: 999px;
  background: color-mix(in srgb, var(--retire-surface) 62%, transparent);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 26px rgb(0 0 0 / 22%), inset 0 1px 0 rgb(255 255 255 / 14%);
  color: var(--retire-primary); font-size: 12px; font-weight: 600; cursor: pointer;
  transition: transform .25s cubic-bezier(.34, 1.56, .64, 1), box-shadow .25s;
}
/* 双层扩散光环 */
.fw-launcher::before,
.fw-launcher::after {
  content: '';
  position: absolute; inset: -4px;
  border: 1px solid rgb(var(--retire-glow-rgb) / 35%);
  border-radius: inherit;
  pointer-events: none;
  animation: fw-ring 2.8s ease-out infinite;
}
.fw-launcher::after { animation-delay: 1.4s; }
.fw-launcher .el-icon { transition: transform .35s cubic-bezier(.34, 1.56, .64, 1); }
.fw-launcher:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 12px 32px rgb(0 0 0 / 28%), 0 0 26px rgb(var(--retire-glow-rgb) / 34%), inset 0 1px 0 rgb(255 255 255 / 24%);
}
.fw-launcher:hover .el-icon { transform: rotate(90deg) scale(1.1); }
.fw-launcher:active { transform: scale(.96); }

/* 弹性入场 / 退场：展开窗口与收起胶囊共用 */
.fw-pop-enter-active { animation: fw-pop-in .52s cubic-bezier(.16, 1, .3, 1) both; }
.fw-pop-leave-active { animation: fw-pop-out .22s ease-in both; }
@keyframes fw-pop-in {
  0% { opacity: 0; transform: translate3d(0, 20px, 0) scale(.92); filter: blur(5px); }
  55% { opacity: 1; transform: translate3d(0, -4px, 0) scale(1.015); filter: blur(0); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0); }
}
@keyframes fw-pop-out {
  to { opacity: 0; transform: translate3d(0, 10px, 0) scale(.96); filter: blur(3px); }
}
@keyframes fw-accent-flow { to { background-position: 200% 0; } }
@keyframes fw-twinkle { 0%, 100% { transform: rotate(0deg) scale(1); opacity: .75; } 50% { transform: rotate(180deg) scale(1.25); opacity: 1; } }
@keyframes fw-head-flow { to { background-position: 200% 0; } }
@keyframes fw-sweep { 0%, 55% { left: -35%; } 90%, 100% { left: 115%; } }
@keyframes fw-shimmer { 0% { transform: translateX(-120%); } 60%, 100% { transform: translateX(120%); } }
@keyframes fw-orb {
  from { transform: translate(-20px, -10px) scale(.9); opacity: .6; }
  to { transform: translate(24px, 18px) scale(1.18); opacity: 1; }
}
@keyframes fw-spin { to { transform: rotate(360deg) scale(1.15); } }
@keyframes fw-pulse {
  0% { box-shadow: 0 0 0 0 rgb(var(--retire-glow-rgb) / 45%); }
  70% { box-shadow: 0 0 0 7px rgb(var(--retire-glow-rgb) / 0%); }
  100% { box-shadow: 0 0 0 0 rgb(var(--retire-glow-rgb) / 0%); }
}
@keyframes fw-ring {
  0% { opacity: .65; transform: scale(1); }
  80%, 100% { opacity: 0; transform: scale(1.22); }
}

@media (max-width: 640px) {
  .fw-window { max-height: calc(100vh - 16px); }
  .fw-body { height: min(56vh, 480px); }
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
  .fw-pop-enter-active,
  .fw-pop-leave-active,
  .fw-body :deep(.opt),
  .fw-body :deep(.choice-card),
  .fw-body :deep(.scheme-card),
  .fw-body :deep(.module-row) {
    animation: none !important;
    transition: none !important;
  }
}
</style>
