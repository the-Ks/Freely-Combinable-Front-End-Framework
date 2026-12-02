<template>
  <section class="app-main" :class="{ 'has-lead': canBack }">
    <!-- 回退符号：作为页面流里的一行（不是浮层），贴在面板左上角上方，不压任何内容 -->
    <div v-if="canBack" class="page-lead">
      <button class="page-back" type="button" title="返回上一页（Alt + ←）" aria-label="返回上一页" @click="goBack">
        <el-icon><ArrowLeft /></el-icon>
        <span>返回</span>
      </button>
    </div>

    <router-view v-slot="{ Component }">
      <transition name="page-float" mode="out-in">
        <keep-alive :include="cachedNames">
          <ErrorBoundary @retry="reload">
            <component :is="Component" :key="$route.fullPath + '-' + renderKey" />
          </ErrorBoundary>
        </keep-alive>
      </transition>
    </router-view>

    <footer v-if="settings.config.showFooter" class="app-footer">
      <span>© {{ year }} 企业信息平台</span>
      <span class="app-footer-sub">通用管理后台脚手架 · Vue 3 + Vite</span>
    </footer>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft } from '@element-plus/icons-vue'
import ErrorBoundary from '@/components/ErrorBoundary.vue'
import { useTagsViewStore, useSettingsStore } from '@/store'
import { useRenderKey, bumpRenderKey } from '@/composables/useRenderKey'

const route = useRoute()
const router = useRouter()
const tags = useTagsViewStore()
const settings = useSettingsStore()
const renderKey = useRenderKey()
const year = new Date().getFullYear()

/** keep-alive 只缓存注册过的组件 name；关闭标签即移出 → 真正销毁重建 */
const cachedNames = computed(() => tags.cached)

// 工作台是根页面，没有上一页可回
const canBack = computed(() => route.path !== '/dashboard' && route.path !== '/login')

/**
 * 返回上一页。三种情况分别处理，避免把人送出系统：
 * 1. 从工作台卡片点进来 —— history.state.back 有上一页，正常回退；
 * 2. 直接输网址 / 刷新进模块 —— 没有上一页，退回工作台（否则会退出站点）；
 * 3. 上一页是登录页 —— 回退会被路由守卫弹回来，直接去工作台。
 */
function goBack() {
  const back = window.history.state && window.history.state.back
  if (typeof back !== 'string' || !back || back.startsWith('/login')) {
    router.push('/dashboard')
    return
  }
  router.back()
}

/** 错误边界重试 / 标签刷新：换一个 key 强制重建当前页 */
function reload() {
  bumpRenderKey()
}
</script>

<style scoped>
/* 上内边距保持 14px：工作台没有回退行，版面与改动前完全一致 */
.app-main {
  flex: 1;
  overflow: auto;
  padding: 14px 16px 18px;
}
/* 有回退行的页面把上内边距压薄：回退行整体只多占 16px，768 高的屏幕上不至于把表格分页顶出视口 */
.app-main.has-lead {
  padding-top: 8px;
}

/* 回退行：子页面顶部占一行（20px），不做底、不做边框、不投影 —— 它是页面流里的一行，
   不是浮在上面的控件；箭头用正文灰，hover 才上主题色 */
.page-lead {
  height: 20px;
  display: flex;
  align-items: center;
  margin-bottom: 2px;
}
.page-back {
  height: 20px;
  padding: 0 5px 0 2px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--retire-text-2);
  cursor: pointer;
  transition:
    color 0.18s var(--retire-ease),
    background-color 0.18s var(--retire-ease);
}
.page-back .el-icon {
  font-size: 15px;
}
.page-back span {
  font-size: calc(12.5px * var(--ui-font-scale));
  line-height: 1;
}
.page-back:hover {
  color: var(--retire-primary-dark);
  background: var(--retire-hover-bg);
}
.page-back:active {
  color: var(--retire-primary);
}
.page-back:focus-visible {
  outline: 2px solid var(--retire-primary);
  outline-offset: 1px;
}

/* 页脚：跟随内容滚动，落在内容末尾 */
.app-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--retire-border);
  color: var(--retire-text-3);
  font-size: calc(11.5px * var(--ui-font-scale));
}
.app-footer-sub {
  color: var(--retire-text-3);
  opacity: 0.85;
}

/* 页面切换：浮现（自下方 12px 升起 + 淡入），离场只做快速淡出，避免两段都慢 */
.page-float-enter-active {
  transition:
    opacity 0.26s cubic-bezier(0.22, 0.61, 0.36, 1),
    transform 0.26s cubic-bezier(0.22, 0.61, 0.36, 1);
}
.page-float-leave-active {
  transition:
    opacity 0.12s ease,
    transform 0.12s ease;
}
.page-float-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.page-float-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion: reduce) {
  .page-float-enter-active,
  .page-float-leave-active {
    transition: none;
  }
  .page-float-enter-from,
  .page-float-leave-to {
    opacity: 1;
    transform: none;
  }
}
</style>
