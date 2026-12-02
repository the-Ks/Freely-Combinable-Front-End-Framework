<template>
  <div
    v-if="views.length > 1"
    class="tags-view"
    :class="`style-${settings.config.tagsStyle}`"
    role="tablist"
    aria-label="页签导航"
  >
    <div class="tags-scroll" ref="scrollRef">
      <button
        v-for="v in views"
        :key="v.path"
        type="button"
        class="tag"
        :class="{ active: isActive(v), affix: v.affix }"
        role="tab"
        :aria-selected="isActive(v) ? 'true' : 'false'"
        :title="v.title"
        @click="go(v)"
        @auxclick="onMiddleClick($event, v)"
        @contextmenu.prevent="openMenu($event, v)"
      >
        <span class="tag-dot" v-if="v.affix" aria-hidden="true" />
        {{ v.title }}
      </button>
    </div>

    <!-- 右键菜单 -->
    <div v-if="menu.visible" class="tag-menu" :style="{ left: menu.x + 'px', top: menu.y + 'px' }" @click.stop>
      <button class="tag-menu-item" @click="refreshCurrent">刷新当前页</button>
      <button class="tag-menu-item" @click="closeCurrent(menu.view)">关闭当前页</button>
      <button class="tag-menu-item" @click="closeOthers(menu.view)">关闭其他</button>
      <button class="tag-menu-item" @click="closeRight(menu.view)">关闭右侧</button>
      <button class="tag-menu-item danger" @click="closeAll">全部关闭</button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTagsViewStore, useSettingsStore } from '@/store'
import { bumpRenderKey } from '@/composables/useRenderKey'

defineOptions({ name: 'TagsView' })

const route = useRoute()
const router = useRouter()
const tags = useTagsViewStore()
const settings = useSettingsStore()

/** 只有一个固定标签时不渲染，避免顶栏下面空一条 */
const views = computed(() => tags.visited)

function isActive(v) {
  return route.path === v.path
}

function go(v) {
  if (isActive(v)) return
  router.push(v.fullPath || v.path)
}

/** 中键关闭（auxclick 在中键松开时触发） */
function onMiddleClick(e, v) {
  if (e.button === 1 && !v.affix) {
    e.preventDefault()
    closeVia(v)
  }
}

/* ---- 右键菜单 ---- */
const menu = ref({ visible: false, x: 0, y: 0, view: null })

function openMenu(e, v) {
  menu.value = { visible: true, x: e.clientX, y: e.clientY, view: v }
}

function closeMenu() {
  menu.value.visible = false
}

function refreshCurrent() {
  const v = menu.value.view || tags.activeOf(route)
  closeMenu()
  if (!v) return
  tags.refresh(v)
  bumpRenderKey()
}

function closeCurrent(v) {
  closeMenu()
  if (!v || v.affix) return
  closeVia(v)
}

function closeOthers(v) {
  closeMenu()
  tags.delOthers(v)
}

function closeRight(v) {
  closeMenu()
  tags.delRight(v)
}

function closeAll() {
  closeMenu()
  const target = tags.delAll()
  router.push(target.fullPath || target.path)
}

/** 关闭后决定去向：优先右侧标签，其次左侧，最后回固定页 */
function closeVia(v) {
  const next = tags.delView(v)
  if (route.path === v.path) {
    router.push((next && (next.fullPath || next.path)) || '/dashboard')
  }
}

/* 点击空白处关闭菜单；滚动时也关掉，避免菜单悬在旧位置 */
function onDocClick() {
  closeMenu()
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('contextmenu', onDocClick)
  nextTick(scrollActiveIntoView)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('contextmenu', onDocClick)
})

function scrollActiveIntoView() {
  const el = document.querySelector('.tags-view .tag.active')
  if (el) el.scrollIntoView({ block: 'nearest', inline: 'center' })
}

// 路由变化后把激活标签滚到可视区
watch(
  () => route.path,
  () => nextTick(scrollActiveIntoView)
)
</script>

<style scoped>
.tags-view {
  position: relative;
  display: flex;
  align-items: center;
  height: 34px;
  padding: 0 12px;
  border-bottom: 1px solid var(--retire-border);
  background: var(--retire-surface);
  flex-shrink: 0;
}
.tags-scroll {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  height: 100%;
  align-items: center;
}
.tags-scroll::-webkit-scrollbar {
  display: none;
}
.tag {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  height: 24px;
  padding: 0 10px;
  border: 1px solid var(--retire-border);
  border-radius: 6px;
  background: var(--retire-surface-2);
  color: var(--retire-text-2);
  font-size: calc(12px * var(--ui-font-scale));
  cursor: pointer;
  white-space: nowrap;
  transition:
    color 0.16s var(--retire-ease),
    border-color 0.16s var(--retire-ease),
    background-color 0.16s var(--retire-ease);
}
.tag:hover {
  color: var(--retire-primary-dark);
  border-color: var(--retire-hover-edge);
}
.tag.active {
  color: var(--retire-primary-dark);
  background: var(--retire-primary-light-8);
  border-color: var(--retire-primary);
  font-weight: 500;
}
.tag-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--retire-primary);
}

/* 页签风格：胶囊 / 下划线（overrides 上面的卡片样式） */
.tags-view.style-pill .tag {
  border-radius: 999px;
  border-color: transparent;
  background: var(--retire-surface-2);
}
.tags-view.style-pill .tag.active {
  background: var(--retire-primary);
  border-color: var(--retire-primary);
  color: #fff;
}
.tags-view.style-pill .tag.active .tag-dot {
  background: #fff;
}

.tags-view.style-line {
  border-bottom-color: var(--retire-border);
}
.tags-view.style-line .tag {
  height: 100%;
  padding: 0 8px;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--retire-text-2);
}
.tags-view.style-line .tag:hover {
  color: var(--retire-primary-dark);
  background: transparent;
}
.tags-view.style-line .tag.active {
  background: transparent;
  border: 0;
  border-bottom: 2px solid var(--retire-primary);
  border-radius: 0;
  color: var(--retire-primary-dark);
  font-weight: 600;
}
.tag-menu {
  position: fixed;
  z-index: 3000;
  min-width: 132px;
  padding: 4px;
  border: 1px solid var(--retire-border);
  border-radius: 8px;
  background: var(--retire-surface);
  box-shadow: var(--retire-shadow-md, 0 8px 24px rgba(31, 52, 84, 0.14));
}
.tag-menu-item {
  display: block;
  width: 100%;
  padding: 7px 12px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  text-align: left;
  font-size: calc(12.5px * var(--ui-font-scale));
  color: var(--retire-text-2);
  cursor: pointer;
}
.tag-menu-item:hover {
  background: var(--retire-hover-bg);
  color: var(--retire-text-1);
}
.tag-menu-item.danger:hover {
  color: var(--retire-danger);
}
</style>
