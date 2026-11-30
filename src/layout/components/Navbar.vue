<template>
  <header class="navbar">
    <!-- 左：官方 LOGO + 平台名称 + 面包屑 -->
    <div class="left">
      <img class="logo" src="/logo.svg" alt="Logo" />
      <div class="brand">
        <span class="brand-name">前端框架</span>
        <span class="brand-sub">通用管理后台模板</span>
      </div>

      <div class="divider"></div>

      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item v-for="(item, index) in matched" :key="index">{{ item }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <!-- 右：主题 + 返回工作台 + 用户 -->
    <div class="right">
      <el-popover placement="bottom-end" :width="318" trigger="click" popper-class="picker-popper">
        <template #reference>
          <button class="theme-btn" type="button" title="主题：配色 / 字体 / 形态 / 布局">
            <el-icon><Brush /></el-icon>
          </button>
        </template>

        <div class="picker">
          <!-- 三条独立轴：配色 / 字体 / 形态，各选各的，互不覆盖 -->
          <div class="picker-row">
            <div class="picker-head">
              <span class="picker-head-title">配色</span>
              <span class="picker-head-sub">色块 · 图表 · 头图</span>
            </div>
            <div class="opt-list" data-cols="4">
              <button
                v-for="p in palettes"
                :key="p.id"
                type="button"
                class="opt"
                :class="{ active: paletteId === p.id }"
                :title="p.desc"
                @click="setPalette(p.id)"
              >
                <span class="dot" :style="{ background: dotOf(p) }"></span>
                <span class="opt-name">{{ p.name }}</span>
              </button>
            </div>
          </div>

          <!-- 字体：正文 / 标题 / 数字三档一起换 -->
          <div class="picker-row">
            <div class="picker-head">
              <span class="picker-head-title">字体</span>
              <span class="picker-head-sub">标题与数字跟随</span>
            </div>
            <div class="opt-list" data-cols="4">
              <button
                v-for="f in fonts"
                :key="f.id"
                type="button"
                class="opt"
                :class="{ active: fontId === f.id }"
                :title="f.desc"
                @click="setFont(f.id)"
              >
                <span class="font-sample" :style="{ fontFamily: `var(${f.cssVar})` }">永 Aa</span>
                <span class="opt-name">{{ f.name }}</span>
              </button>
            </div>
          </div>

          <!-- 形态：圆角 / 投影 / 底纹 -->
          <div class="picker-row">
            <div class="picker-head">
              <span class="picker-head-title">形态</span>
              <span class="picker-head-sub">圆角 · 投影 · 底纹</span>
            </div>
            <div class="opt-list" data-cols="4">
              <button
                v-for="s in skins"
                :key="s.id"
                type="button"
                class="opt"
                :class="{ active: skinId === s.id }"
                :title="s.desc"
                @click="setSkin(s.id)"
              >
                <span class="skin-sample" :data-s="s.id"></span>
                <span class="opt-name">{{ s.name }}</span>
              </button>
            </div>
          </div>

        </div>
      </el-popover>

      <el-button v-if="route.path !== '/dashboard'" text class="home-btn" @click="goHome">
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
          <el-input v-model="pwdForm.oldPassword" type="password" show-password autocomplete="off" placeholder="请输入当前登录密码" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="pwdForm.newPassword" type="password" show-password autocomplete="new-password" placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="pwdForm.confirmPassword" type="password" show-password autocomplete="new-password" placeholder="请再次输入新密码" />
        </el-form-item>
      </el-form>
      <div class="pwd-tip">
        密码需 8-20 位，包含大写字母、小写字母、数字、特殊字符中至少 3 种，且不能包含账号名、连续字符或弱口令（以系统口令策略为准）。
      </div>
      <template #footer>
        <el-button @click="pwdDialog = false">取消</el-button>
        <el-button type="primary" :loading="pwdLoading" @click="submitPwd">确定修改</el-button>
      </template>
    </el-dialog>
  </header>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { HomeFilled, Brush, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store'
import { useTheme } from '@/theme'
import { updateOwnPwd } from '@/api/login'
import { encryptPassword } from '@/utils/crypto'


const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const {
  palettes,
  paletteId,
  setPalette,
  fonts,
  fontId,
  setFont,
  skins,
  skinId,
  setSkin
} = useTheme()

/** 配色卡的小色板：三条硬分界的竖条，比渐变更容易一眼看出是哪套色 */
function dotOf(p) {
  const [a, b, c] = p.swatch
  return `linear-gradient(90deg, ${a} 0 33.4%, ${b} 33.4% 66.7%, ${c} 66.7% 100%)`
}

const nickName = computed(() => userStore.nickName || userStore.name)
const avatarText = computed(() => (nickName.value || '用户').slice(-2))
// 面包屑只取页面级标题：去掉相邻重复项，并排除与固定首项「工作台」重复的
const matched = computed(() => {
  const titles = route.matched.filter(r => r.meta && r.meta.title).map(r => r.meta.title)
  const uniq = titles.filter((t, i) => t !== titles[i - 1])
  return uniq.filter(t => t !== '工作台')
})

function goHome() {
  router.push('/dashboard')
}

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
      }, trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value && value !== pwdForm.newPassword) callback(new Error('两次输入的密码不一致'))
        else callback()
      }, trigger: 'blur'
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
  height: 64px; flex-shrink: 0;
  background: var(--retire-surface);
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 22px;
  border-bottom: 1px solid var(--retire-border);
  box-shadow: var(--retire-shadow-sm);
  transition: background-color .24s var(--retire-ease), border-color .24s var(--retire-ease);
}
.left { display: flex; align-items: center; gap: 12px; min-width: 0; }
.logo { height: 36px; width: auto; display: block; }
.brand { display: flex; flex-direction: column; line-height: 1.25; }
.brand-name { font-size: calc(17px * var(--ui-font-scale)); font-weight: 700; color: var(--retire-primary-dark); letter-spacing: 1px; }
.brand-sub { font-size: calc(11.5px * var(--ui-font-scale)); color: var(--retire-text-3); letter-spacing: .3px; }
.divider { width: 1px; height: 26px; background: var(--retire-border); margin: 0 6px; }

.left :deep(.el-breadcrumb) { font-size: calc(13.5px * var(--ui-font-scale)); }
.left :deep(.el-breadcrumb__inner) { color: var(--retire-text-3); font-weight: 400; }
.left :deep(.el-breadcrumb__item:last-child .el-breadcrumb__inner) { color: var(--retire-text-1); font-weight: 600; }

.right { display: flex; align-items: center; gap: 8px; }
/* 主题切换按钮：圆形描边按钮，hover 时染上当前主题色 */
.theme-btn {
  width: 34px; height: 34px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  border: 1px solid var(--retire-border-strong);
  background: var(--retire-surface);
  color: var(--retire-text-2); cursor: pointer;
  transition: color .18s var(--retire-ease), border-color .18s var(--retire-ease), background-color .18s var(--retire-ease), box-shadow .18s var(--retire-ease);
}
.theme-btn:hover {
  color: var(--retire-primary);
  border-color: var(--retire-hover-edge);
  background: var(--retire-hover-bg);
  box-shadow: 0 4px 12px rgb(var(--retire-glow-rgb) / .16);
}
.home-btn { color: var(--retire-text-2); font-size: calc(13.5px * var(--ui-font-scale)); }
.home-btn:hover { color: var(--retire-primary-dark); background: var(--retire-primary-light); }

.user {
  cursor: pointer; display: flex; align-items: center; gap: 7px;
  padding: 5px 10px 5px 5px; border-radius: 20px; transition: background .16s;
}
.user:hover { background: var(--retire-surface-2); }
.avatar {
  width: 30px; height: 30px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background-image: linear-gradient(135deg, var(--retire-primary), var(--retire-primary-dark));
  color: var(--retire-primary-fg); font-size: calc(12px * var(--ui-font-scale)); font-weight: 600;
}
.uname { font-size: calc(13.5px * var(--ui-font-scale)); color: var(--retire-text-1); }
.uname { font-size: calc(13.5px * var(--ui-font-scale)); color: #1b2334; }
.pwd-tip {
  margin: -4px 4px 0; font-size: calc(12px * var(--ui-font-scale));
  line-height: 1.7; color: var(--el-text-color-secondary);
}
</style>
