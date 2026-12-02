<template>
  <header class="navbar" :class="`variant-${variant}`">
    <!-- 左：LOGO + 平台名称 + 面包屑；侧栏布局下省掉 LOGO，只留面包屑 -->
    <div class="left">
      <template v-if="variant === 'full' && settings.config.showLogo">
        <img class="logo" src="/logo.svg" alt="Logo" />
        <div class="brand">
          <span class="brand-name">企业信息平台</span>
          <span class="brand-sub">通用管理后台</span>
        </div>
        <div class="divider"></div>
      </template>

      <el-breadcrumb v-if="showBreadcrumb" separator="/">
        <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item v-for="(item, index) in matched" :key="index">{{ item }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 顶栏导航：仅 full 变体（顶部 / 顶栏+侧栏布局）渲染，与侧栏共用同一份路由数据。
         menu-trigger="click"：点标题展开子菜单再点子项，避免 hover 弹层在鼠标移动途中
         提前关闭导致首次点击落空、页面跳回原处的问题 -->
    <nav v-if="variant === 'full'" ref="topNavRef" class="top-nav" :class="{ 'is-scrollable': navScrollable }">
      <el-menu
        mode="horizontal"
        menu-trigger="click"
        :default-active="activeMenu"
        :ellipsis="false"
        :unique-opened="settings.config.menuAccordion"
        :router="!mixMode"
        class="top-menu"
        @select="onTopSelect"
        @open="onSubOpen"
      >
        <template v-for="route in navRoutes" :key="route.path">
          <!-- 只有一级：直接菜单项 -->
          <el-menu-item v-if="hasOneChild(route)" :index="resolvePath(route)">
            <el-icon v-if="settings.config.showMenuIcon"><component :is="icon(route)" /></el-icon>
            <span>{{ title(route) }}</span>
          </el-menu-item>
          <!-- 多级：悬浮弹出子菜单 -->
          <el-sub-menu v-else :index="route.path">
            <template #title>
              <el-icon v-if="settings.config.showMenuIcon"><component :is="icon(route)" /></el-icon>
              <span>{{ route.meta?.title }}</span>
            </template>
            <el-menu-item v-for="child in route.children" :key="child.path" :index="join(route.path, child.path)">
              {{ child.meta?.title }}
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </nav>

    <!-- 右：动作区（齿轮/搜索/帮助/通知）+ 返回工作台 + 用户。
         齿轮打开全局悬浮调节窗，浮在页面之上，调节时当前页面保持可见。 -->
    <div class="right">
      <!-- 动作区：搜索 / 框架调节 / 帮助 / 通知，宿主项目可整块替换 -->
      <div class="nav-slot">
        <el-tooltip :content="fw.visible ? '收起框架调节' : '打开框架调节（悬浮窗）'" placement="bottom">
          <button class="nav-btn" type="button" aria-label="框架调节" @click="toggleTune">
            <el-icon><Setting /></el-icon>
          </button>
        </el-tooltip>

        <div class="global-search">
          <el-icon><Search /></el-icon>
          <input
            ref="searchRef"
            v-model="keyword"
            class="search-input"
            type="search"
            placeholder="搜索菜单、记录"
            @keyup.enter="onSearch"
          />
          <span class="kbd">Ctrl K</span>
        </div>

        <el-tooltip content="帮助中心" placement="bottom">
          <button class="nav-btn" type="button" aria-label="帮助中心" @click="onHelp">
            <el-icon><QuestionFilled /></el-icon>
          </button>
        </el-tooltip>

        <el-popover placement="bottom-end" :width="292" trigger="click">
          <template #reference>
            <button class="nav-btn" type="button" aria-label="通知">
              <el-badge :value="unreadCount" :max="9" :hidden="!unreadCount" class="notice-badge">
                <el-icon><Bell /></el-icon>
              </el-badge>
            </button>
          </template>

          <div class="notice">
            <div class="notice-head">
              <span class="notice-head-title">通知</span>
              <button type="button" class="notice-link" @click="readAll">全部已读</button>
            </div>
            <button v-for="n in notices" :key="n.title" type="button" class="notice-item" @click="openNotice(n)">
              <span class="notice-dot" :class="{ read: n.read }"></span>
              <span class="notice-main">
                <span class="notice-title">{{ n.title }}</span>
                <span class="notice-time">{{ n.time }}</span>
              </span>
            </button>
            <div class="notice-foot">
              <el-button link type="primary" @click="goMessage">进入消息中心</el-button>
            </div>
          </div>
        </el-popover>
      </div>

      <el-button v-if="showHomeButton && route.path !== '/dashboard'" text class="home-btn" @click="goHome">
        <el-icon><HomeFilled /></el-icon>
        <span>返回工作台</span>
      </el-button>

      <el-dropdown @command="handleCommand">
        <span class="user">
          <span class="avatar">{{ avatarText }}</span>
          <span class="uname">{{ nickName || '未登录' }}</span>
          <el-icon><ArrowDown /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="pwd">
              <el-icon><Lock /></el-icon>修改密码
            </el-dropdown-item>
            <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- 修改当前登录用户密码 -->
    <el-dialog v-model="pwdDialog" title="修改密码" width="460px" :close-on-click-modal="false" @closed="resetPwdForm">
      <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" label-width="100px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input
            v-model="pwdForm.oldPassword"
            type="password"
            show-password
            autocomplete="off"
            placeholder="请输入当前登录密码"
          />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="pwdForm.newPassword"
            type="password"
            show-password
            autocomplete="new-password"
            placeholder="请输入新密码"
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="pwdForm.confirmPassword"
            type="password"
            show-password
            autocomplete="new-password"
            placeholder="请再次输入新密码"
          />
        </el-form-item>
      </el-form>
      <div class="pwd-tip">
        密码需 8-20 位，包含大写字母、小写字母、数字、特殊字符中至少 3
        种，且不能包含账号名、连续字符或弱口令（以系统口令策略为准）。
      </div>
      <template #footer>
        <el-button @click="pwdDialog = false">取消</el-button>
        <el-button type="primary" :loading="pwdLoading" @click="submitPwd">确定修改</el-button>
      </template>
    </el-dialog>
  </header>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Bell, HomeFilled, Lock, QuestionFilled, Search, Setting } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useUserStore, useSettingsStore, usePermissionStore, useFloatWindowStore } from '@/store'
import { updateOwnPwd } from '@/api/login'
import { encryptPassword } from '@/utils/crypto'
import * as icons from '@element-plus/icons-vue'

const props = defineProps({
  /** full = 顶栏布局；simple = 侧栏/导轨布局下省掉 LOGO 区 */
  variant: { type: String, default: 'full' },
  /** 混合导航：顶栏只当一级模块选择器，点一级模块切换侧栏子菜单 */
  mixMode: { type: Boolean, default: false },
  /** 混合导航下当前高亮的一级模块路径 */
  activeRoot: { type: String, default: '' }
})
const emit = defineEmits(['mix-root'])

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const settings = useSettingsStore()
const permissionStore = usePermissionStore()
const fw = useFloatWindowStore()

/* ---------- 顶栏横向菜单：与侧栏共用 permissionRoutes ---------- */
const navRoutes = computed(() => (permissionStore.routes || []).filter((r) => !r.hidden))
const activeMenu = computed(() => (props.mixMode ? props.activeRoot : route.path))
function hasOneChild(r) {
  return !r.children || r.children.length <= 1
}
function icon(r) {
  const name = r.meta?.icon || 'Menu'
  const key = name.charAt(0).toUpperCase() + name.slice(1)
  return icons[key] || icons.Menu
}
function title(r) {
  return (r.children && r.children[0]?.meta?.title) || r.meta?.title
}
function resolvePath(r) {
  return r.path
}
function join(parent, child) {
  return (parent === '/' ? '' : parent) + '/' + child
}

/** 混合导航：展开一级模块的子菜单时，同步切换侧栏 */
function onSubOpen(index) {
  if (!props.mixMode) return
  const root = navRoutes.value.find((r) => r.path === index)
  if (root) emit('mix-root', root.path)
}

/** 混合导航：点一级模块只切换侧栏，不跳路由；点子项才真正跳转 */
function onTopSelect(index) {
  if (!props.mixMode) return
  const root = navRoutes.value.find((r) => r.path === index)
  if (root && root.children && root.children.length > 1) {
    emit('mix-root', root.path)
    return
  }
  router.push(index)
}

/* 菜单放不下时给右侧渐隐提示，而不是硬裁在搜索框边上 */
const topNavRef = ref()
const navScrollable = ref(false)
function updateNavScroll() {
  const el = topNavRef.value
  if (el) navScrollable.value = el.scrollWidth > el.clientWidth + 2
}
const showBreadcrumb = computed(() => settings.config.showBreadcrumb)
const showHomeButton = computed(() => settings.config.showHomeButton)
const nickName = computed(() => userStore.nickName || userStore.name)
const avatarText = computed(() => (nickName.value || '用户').slice(-2))
// 面包屑只取页面级标题：去掉相邻重复项，并排除与固定首项「工作台」重复的
const matched = computed(() => {
  const titles = route.matched.filter((r) => r.meta && r.meta.title).map((r) => r.meta.title)
  const uniq = titles.filter((t, i) => t !== titles[i - 1])
  return uniq.filter((t) => t !== '工作台')
})

function goHome() {
  router.push('/dashboard')
}

/* ---------- 顶栏占位交互：搜索 / 帮助 / 通知 ---------- */
const searchRef = ref()
const keyword = ref('')
const notices = ref([
  { title: '账号安全验证提醒', time: '10:24', read: false },
  { title: '员工入职信息待审核', time: '09:48', read: false },
  { title: '平台例行维护通知', time: '昨天', read: true }
])
const unreadCount = computed(() => notices.value.filter((n) => !n.read).length)

/** 搜索只做菜单级跳转，完整检索留给业务后端 */
const SEARCH_MAP = [
  { name: '员工台账', keys: ['员工', '台账', '列表'], path: '/nav1/list' },
  { name: '入职登记', keys: ['入职', '登记', '表单'], path: '/nav1/form' },
  { name: '员工档案', keys: ['档案', '详情'], path: '/nav2/detail' },
  { name: '人力数据', keys: ['人力', '数据', '图表'], path: '/nav2/analysis' },
  { name: '通知公告', keys: ['通知', '公告', '图文'], path: '/nav3/content' },
  { name: '系统设置', keys: ['系统', '设置'], path: '/nav3/setting' },
  { name: '公告编辑', keys: ['编辑', '富文本'], path: '/nav4/editor' },
  { name: '附件归档', keys: ['附件', '上传'], path: '/nav4/upload' },
  { name: '消息中心', keys: ['消息', '中心'], path: '/nav4/message' },
  { name: '框架调节', keys: ['框架', '调节', '主题', '布局'], action: 'tune' }
]

function onSearch() {
  const kw = keyword.value.trim()
  if (!kw) {
    searchRef.value && searchRef.value.focus()
    return
  }
  const hit = SEARCH_MAP.find((i) => i.keys.some((k) => k.includes(kw) || kw.includes(k)))
  if (hit) {
    if (hit.action === 'tune') {
      fw.open()
      ElMessage.success('已打开框架调节悬浮窗')
    } else {
      router.push(hit.path)
      ElMessage.success(`已打开「${hit.name}」（占位搜索）`)
    }
  } else {
    ElMessage.info(`没有匹配的菜单：「${kw}」`)
  }
}

/** 顶栏齿轮：一键展开/收起悬浮调节窗，不跳页 */
function toggleTune() {
  fw.toggle()
}

function onHelp() {
  ElMessage.info('帮助中心占位：可放使用文档、快捷键与反馈入口')
}

function readAll() {
  notices.value.forEach((n) => (n.read = true))
  ElMessage.success('已全部标记为已读')
}

function openNotice(n) {
  n.read = true
  router.push('/nav4/message')
}

function goMessage() {
  router.push('/nav4/message')
}

function onKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
    e.preventDefault()
    searchRef.value && searchRef.value.focus()
  }
}

watch(
  () => props.variant,
  () => nextTick(updateNavScroll)
)

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', updateNavScroll)
  nextTick(updateNavScroll)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', updateNavScroll)
})

const pwdDialog = ref(false)
const pwdLoading = ref(false)
const pwdFormRef = ref()
const pwdForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })
const pwdRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value && value === pwdForm.oldPassword) callback(new Error('新密码不能与原密码相同'))
        else callback()
      },
      trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value && value !== pwdForm.newPassword) callback(new Error('两次输入的密码不一致'))
        else callback()
      },
      trigger: 'blur'
    }
  ]
}

function resetPwdForm() {
  Object.assign(pwdForm, { oldPassword: '', newPassword: '', confirmPassword: '' })
  if (pwdFormRef.value) pwdFormRef.value.clearValidate()
}

function openPwdDialog() {
  resetPwdForm()
  pwdDialog.value = true
}

async function submitPwd() {
  const valid = await pwdFormRef.value.validate().catch(() => false)
  if (!valid) return
  pwdLoading.value = true
  try {
    // 原密码与新密码都用服务端公钥加密后提交
    const [oldPassword, newPassword] = await Promise.all([
      encryptPassword(pwdForm.oldPassword),
      encryptPassword(pwdForm.newPassword)
    ])
    await updateOwnPwd({ oldPassword, newPassword })
    ElMessage.success('密码修改成功，下次登录请使用新密码')
    pwdDialog.value = false
  } finally {
    pwdLoading.value = false
  }
}

function handleCommand(cmd) {
  if (cmd === 'logout') userStore.logout()
  else if (cmd === 'pwd') openPwdDialog()
}
</script>

<style scoped>
.navbar {
  height: var(--fw-header-h, 64px);
  flex-shrink: 0;
  background: var(--retire-surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  border-bottom: 1px solid var(--retire-border);
  box-shadow: var(--retire-shadow-sm);
  transition:
    background-color 0.24s var(--retire-ease),
    border-color 0.24s var(--retire-ease);
}
.left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.logo {
  height: 36px;
  width: auto;
  display: block;
}
.brand {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}
.brand-name {
  font-size: calc(17px * var(--ui-font-scale));
  font-weight: 700;
  color: var(--retire-primary-dark);
  letter-spacing: 1px;
}
.brand-sub {
  font-size: calc(11.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
  letter-spacing: 0.3px;
}
.divider {
  width: 1px;
  height: 26px;
  background: var(--retire-border);
  margin: 0 6px;
}

.left :deep(.el-breadcrumb) {
  font-size: calc(13.5px * var(--ui-font-scale));
}
.left :deep(.el-breadcrumb__inner) {
  color: var(--retire-text-3);
  font-weight: 400;
}
.left :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) {
  color: var(--retire-text-1);
  font-weight: 600;
}

/* 顶栏布局下横向导航已表明当前位置，面包屑与 LOGO 区让位给菜单 */
.navbar.variant-full .left :deep(.el-breadcrumb) {
  display: none;
}

/* 顶栏横向导航：占据中段弹性空间，超宽菜单横向滚动并在右侧渐隐提示 */
.top-nav {
  position: relative;
  flex: 1;
  min-width: 0;
  padding: 0 10px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}
.top-nav::-webkit-scrollbar {
  display: none;
}
.top-nav::after {
  content: '';
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 28px;
  background: linear-gradient(to right, transparent, var(--retire-surface));
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s var(--retire-ease);
}
.top-nav.is-scrollable::after {
  opacity: 1;
}

.top-nav :deep(.el-menu) {
  --el-menu-bg-color: transparent;
  --el-menu-text-color: var(--retire-text-2);
  --el-menu-active-color: var(--retire-primary-dark);
  --el-menu-hover-bg-color: var(--retire-hover-bg);
  background: transparent;
  border-bottom: none;
  height: var(--fw-header-h, 64px);
}
.top-nav :deep(.el-menu-item),
.top-nav :deep(.el-sub-menu__title) {
  height: var(--fw-header-h, 64px);
  line-height: var(--fw-header-h, 64px);
  padding: 0 10px !important;
  margin: 0 1px;
  font-size: calc(14px * var(--ui-font-scale));
  font-weight: 500;
  border-bottom: none !important;
  transition: color 0.18s var(--retire-ease);
}
.top-nav :deep(.el-menu-item .el-icon),
.top-nav :deep(.el-sub-menu__title .el-icon) {
  margin-right: 5px;
  font-size: 15px;
}
.top-nav :deep(.el-menu-item:hover),
.top-nav :deep(.el-sub-menu__title:hover) {
  color: var(--retire-primary-dark);
  background: transparent;
}
.top-nav :deep(.el-menu-item.is-active) {
  color: var(--retire-primary-dark);
  font-weight: 600;
  background: transparent;
}
/* 选中项底部指示条跟随主题主色 */
.top-nav :deep(.el-menu-item.is-active::after) {
  content: '';
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 0;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: var(--retire-primary);
}
.top-nav :deep(.el-sub-menu .el-menu) {
  background: var(--retire-surface);
  border: 1px solid var(--retire-border);
  border-radius: 10px;
  box-shadow: var(--retire-shadow-md);
  padding: 6px;
}
.top-nav :deep(.el-sub-menu .el-menu .el-menu-item) {
  height: 38px;
  line-height: 38px;
  margin: 2px 0;
  border-radius: 7px;
  color: var(--retire-text-2);
  font-weight: 400;
  font-size: calc(13px * var(--ui-font-scale));
}
.top-nav :deep(.el-sub-menu .el-menu .el-menu-item:hover) {
  background: var(--retire-hover-bg);
  color: var(--retire-primary-dark);
}
.top-nav :deep(.el-sub-menu .el-menu .el-menu-item.is-active) {
  background: var(--retire-primary-light);
  color: var(--retire-primary-dark);
  font-weight: 500;
}

.right {
  display: flex;
  align-items: center;
  gap: 8px;
}
/* 动作区：搜索 / 帮助 / 通知三个占位入口，宿主项目可整块替换 */
.nav-slot {
  display: flex;
  align-items: center;
  gap: 6px;
}

.global-search {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 9px;
  border: 1px solid var(--retire-border);
  border-radius: 17px;
  background: var(--retire-surface-2);
  color: var(--retire-text-3);
  transition:
    border-color 0.18s var(--retire-ease),
    background-color 0.18s var(--retire-ease),
    box-shadow 0.18s var(--retire-ease);
}
.global-search:focus-within {
  border-color: var(--retire-primary);
  background: var(--retire-surface);
  box-shadow: 0 0 0 3px rgb(var(--retire-glow-rgb) / 0.12);
}
.global-search .el-icon {
  font-size: 14px;
}
.search-input {
  width: 142px;
  border: 0;
  outline: none;
  background: transparent;
  font-family: inherit;
  font-size: calc(12.5px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
.search-input::placeholder {
  color: var(--retire-text-3);
}
.search-input::-webkit-search-cancel-button {
  display: none;
}
.kbd {
  padding: 1px 5px;
  border: 1px solid var(--retire-border);
  border-radius: 4px;
  background: var(--retire-surface);
  color: var(--retire-text-3);
  font-size: 10px;
  line-height: 1.5;
  white-space: nowrap;
}

.nav-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 50%;
  background: transparent;
  color: var(--retire-text-2);
  cursor: pointer;
  transition:
    color 0.16s var(--retire-ease),
    background-color 0.16s var(--retire-ease),
    border-color 0.16s var(--retire-ease);
}
.nav-btn:hover {
  color: var(--retire-primary);
  border-color: var(--retire-hover-edge);
  background: var(--retire-hover-bg);
}
.notice-badge :deep(.el-badge__content) {
  top: 2px;
  right: 4px;
  height: 14px;
  line-height: 14px;
  padding: 0 4px;
  font-size: 10px;
}

/* 通知浮层内容（popover 本体 teleport 到 body，内容仍带 scoped 属性） */
.notice-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  margin-bottom: 4px;
  border-bottom: 1px solid var(--retire-border);
}
.notice-head-title {
  font-size: calc(13px * var(--ui-font-scale));
  font-weight: 600;
  color: var(--retire-text-1);
}
.notice-link {
  border: 0;
  background: transparent;
  cursor: pointer;
  color: var(--retire-text-3);
  font-size: calc(11px * var(--ui-font-scale));
}
.notice-link:hover {
  color: var(--retire-primary);
}
.notice-item {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 6px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  cursor: pointer;
  text-align: left;
}
.notice-item:hover {
  background: var(--retire-surface-2);
}
.notice-dot {
  width: 6px;
  height: 6px;
  margin-top: 6px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--retire-primary);
}
.notice-dot.read {
  background: var(--retire-border-strong);
}
.notice-main {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.notice-title {
  font-size: calc(12.5px * var(--ui-font-scale));
  color: var(--retire-text-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.notice-time {
  font-size: calc(10.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}
.notice-foot {
  padding-top: 6px;
  margin-top: 4px;
  border-top: 1px solid var(--retire-border);
  text-align: center;
}

.navbar.variant-simple .left {
  gap: 6px;
}
.home-btn {
  color: var(--retire-text-2);
  font-size: calc(13.5px * var(--ui-font-scale));
}
.home-btn:hover {
  color: var(--retire-primary-dark);
  background: var(--retire-primary-light);
}

.user {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 10px 5px 5px;
  border-radius: 20px;
  transition: background 0.16s;
}
.user:hover {
  background: var(--retire-surface-2);
}
.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-image: linear-gradient(135deg, var(--retire-primary), var(--retire-primary-dark));
  color: var(--retire-primary-fg);
  font-size: calc(12px * var(--ui-font-scale));
  font-weight: 600;
}
.uname {
  font-size: calc(13.5px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
.pwd-tip {
  margin: -4px 4px 0;
  font-size: calc(12px * var(--ui-font-scale));
  line-height: 1.7;
  color: var(--el-text-color-secondary);
}

/* 中屏收起副标题、缩短搜索框，把空间让给导航菜单 */
@media (max-width: 1400px) {
  .brand-sub {
    display: none;
  }
  .search-input {
    width: 96px;
  }
}
/* 窄中屏：快捷键提示让位，导航 7 项完整可见 */
@media (max-width: 1320px) {
  .navbar {
    padding: 0 14px;
  }
  .kbd {
    display: none;
  }
  .search-input {
    width: 76px;
  }
}
@media (max-width: 1100px) {
  .global-search {
    display: none;
  }
}
@media (max-width: 720px) {
  .navbar {
    padding: 0 12px;
  }
  .home-btn span {
    display: none;
  }
  .uname {
    display: none;
  }
}
</style>
