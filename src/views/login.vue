<template>
  <div class="login-shell">
    <!-- 全屏背景：纯 CSS 渐变，不依赖任何业务图片 -->
    <div class="bg-slides">
      <div class="bg-slide active" />
      <div class="bg-mask" />
    </div>

    <!-- 顶部品牌栏：替换为你的系统名称与 Logo -->
    <header class="login-header">
      <div class="brand-row">
        <img class="brand-logo-img" src="/logo.svg" alt="Logo" />
        <div class="brand-text">
          <h2>企业内部信息管理平台</h2>
          <p>K科技 · 演示环境</p>
        </div>
      </div>
      <div class="header-side">简洁 · 稳定 · 易用 · 可扩展</div>
    </header>

    <!-- 主体 -->
    <main class="login-main">
      <div class="hero-text">
        <h1>一个平台，打通企业信息</h1>
        <p class="hero-sub">人事 · 行政 · 协同 · 数据，一个工作台全部搞定</p>
        <ul class="hero-points">
          <li><span class="dot" />员工、公告、审批与附件统一入口</li>
          <li><span class="dot" />角色权限精细到按钮，数据安全可控</li>
          <li><span class="dot" />多套主题外观，随时切换适配场景</li>
        </ul>
      </div>

      <!-- 半透明登录卡 -->
      <div class="login-card">
        <h3 class="box-title">账号登录</h3>
        <p class="box-sub">欢迎回来，请使用工号或账号登录</p>

        <el-form ref="formRef" :model="form" :rules="rules" size="large" class="login-form">
          <el-form-item prop="username">
            <el-input v-model="form.username" placeholder="请输入学号 / 工号或账号" :prefix-icon="User" clearable />
          </el-form-item>
          <el-form-item prop="password">
            <el-input v-model="form.password" type="password" show-password placeholder="请输入密码"
                      :prefix-icon="Lock" @keyup.enter="handleLogin" />
          </el-form-item>

          <div class="form-extra">
            <el-checkbox v-model="remember">记住账号</el-checkbox>
            <a class="link" @click="help">忘记密码？</a>
          </div>

          <el-button class="login-btn" type="primary" :loading="loading" @click="handleLogin">登 录</el-button>
        </el-form>

        <div class="box-links">
          <a @click="help">账号激活</a><i>·</i><a @click="help">在线帮助</a>
        </div>


      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/store'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)

const REMEMBER_KEY = 'frame-username'
const remember = ref(true)

const form = reactive({
  // username: localStorage.getItem(REMEMBER_KEY) ,
  // password: ''
  username: '',
  password: ''
})
const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

function help() {
  ElMessage.info('请联系系统管理员获取账号或重置密码')
}

async function handleLogin() {
  await formRef.value.validate()
  loading.value = true
  try {
    await userStore.login(form.username, form.password)
    await userStore.getInfo()
    if (remember.value) {
      localStorage.setItem(REMEMBER_KEY, form.username)
    } else {
      localStorage.removeItem(REMEMBER_KEY)
    }
    ElMessage.success('登录成功')
    router.push('/')
  } catch (e) {
    ElMessage.error(e.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-shell {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100vh;
  min-height: 600px;
  overflow: hidden;
  /* 深色底上的文字统一为秘银色，避免纯白刺眼 */
  --login-text: #d3d6d9;
  color: var(--login-text);
}

/* ---------- 背景：通用渐变，可按品牌色自行替换 ---------- */
.bg-slides { position: absolute; inset: 0; z-index: 0; }
.bg-slide {
  position: absolute; inset: 0;
  background:
    radial-gradient(circle at 18% 28%, rgba(59, 130, 246, .38), transparent 42%),
    radial-gradient(circle at 82% 68%, rgba(14, 165, 233, .28), transparent 38%),
    radial-gradient(circle at 50% 100%, rgba(30, 64, 175, .35), transparent 55%),
    linear-gradient(135deg, #0b1a33 0%, #102a4c 55%, #0d3b5e 100%);
}
.bg-mask {
  position: absolute; inset: 0;
  background: linear-gradient(100deg, rgba(9, 18, 38, .35) 0%, rgba(9, 18, 38, .12) 55%, rgba(9, 18, 38, .28) 100%);
}

/* ---------- 顶部 ---------- */
.login-header {
  position: relative; z-index: 2;
  display: flex; align-items: center; justify-content: space-between;
  padding: 26px 64px;
}
.brand-row { display: flex; align-items: center; gap: 14px; }
.brand-logo-img { height: 46px; width: auto; display: block; filter: drop-shadow(0 3px 10px rgba(0, 0, 0, .25)); }
.brand-text h2 { margin: 0; font-size: calc(20px * var(--ui-font-scale)); font-weight: 600; letter-spacing: 1px; }
.brand-text p { margin: 3px 0 0; font-size: calc(12.5px * var(--ui-font-scale)); color: rgba(211, 214, 217, .88); letter-spacing: 1px; }
.header-side { font-size: calc(13px * var(--ui-font-scale)); letter-spacing: 3px; color: rgba(211, 214, 217, .9); }

/* ---------- 主体 ---------- */
.login-main {
  position: relative; z-index: 2;
  flex: 1;
  display: flex; align-items: center; justify-content: space-between;
  gap: 40px;
  width: 100%; max-width: 1320px;
  margin: 0 auto;
  padding: 0 64px 40px;
  box-sizing: border-box;
}
.hero-text { flex: 1; max-width: 620px; text-shadow: 0 2px 18px rgba(0, 0, 0, .28); }
.hero-text h1 {
  margin: 0; font-size: calc(42px * var(--ui-font-scale)); font-weight: 700;
  letter-spacing: 2px; line-height: 1.3;
  color: #d3d6d9;
}
.hero-sub { margin: 16px 0 0; font-size: calc(16px * var(--ui-font-scale)); color: rgba(211, 214, 217, .92); letter-spacing: .5px; }
.hero-points { list-style: none; margin: 30px 0 0; padding: 0; }
.hero-points li {
  display: flex; align-items: center; gap: 10px;
  font-size: calc(14.5px * var(--ui-font-scale)); color: rgba(211, 214, 217, .94);
  padding: 7px 0;
}
.hero-points .dot {
  width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
  background: #d3d6d9; box-shadow: 0 0 0 4px rgba(211, 214, 217, .22);
}

/* ---------- 半透明登录卡（75%） ---------- */
.login-card {
  flex: 0 0 400px;
  padding: 36px 32px 26px;
  background: rgba(255, 255, 255, .75);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, .55);
  border-radius: 16px;
  box-shadow: 0 22px 56px rgba(9, 20, 42, .28);
  color: #1b2334;
}
.box-title { margin: 0; font-size: calc(23px * var(--ui-font-scale)); font-weight: 600; color: #16305a; letter-spacing: 1px; }
.box-sub { margin: 8px 0 24px; font-size: calc(13px * var(--ui-font-scale)); color: #6b7488; }

.login-form :deep(.el-form-item) { margin-bottom: 18px; }
.login-form :deep(.el-input__wrapper) {
  height: 46px; border-radius: 10px;
  background: rgba(255, 255, 255, .9);
  box-shadow: 0 0 0 1px rgba(34, 92, 166, .18) inset;
}
.login-form :deep(.el-input__wrapper.is-focus) { box-shadow: 0 0 0 1.5px #225ca6 inset; }
.login-form :deep(.el-input__inner) { font-size: calc(15px * var(--ui-font-scale)); }

.form-extra { display: flex; align-items: center; justify-content: space-between; margin: -4px 0 16px; }
.form-extra :deep(.el-checkbox__label) { color: #4b5563; font-size: calc(13px * var(--ui-font-scale)); }
.link { font-size: calc(13px * var(--ui-font-scale)); color: #225ca6; cursor: pointer; text-decoration: none; }
.link:hover { color: #16305a; }

.login-btn {
  width: 100%; height: 46px; font-size: calc(16px * var(--ui-font-scale)); letter-spacing: 4px; font-weight: 500;
  border: none; border-radius: 10px;
  background: linear-gradient(135deg, #2f6fb8, #225ca6);
  box-shadow: 0 8px 20px rgba(34, 92, 166, .28);
}
.login-btn:hover { background: linear-gradient(135deg, #225ca6, #1a4d8f); }

.box-links { margin-top: 16px; text-align: center; font-size: calc(12.5px * var(--ui-font-scale)); color: #9aa3b2; }
.box-links a { color: #6b7488; cursor: pointer; text-decoration: none; }
.box-links a:hover { color: #225ca6; }
.box-links i { margin: 0 8px; font-style: normal; }

.box-tip {
  display: flex; align-items: flex-start; gap: 6px;
  margin-top: 18px; padding: 9px 11px;
  background: rgba(34, 92, 166, .07); border: 1px solid rgba(34, 92, 166, .14); border-radius: 9px;
  font-size: calc(12px * var(--ui-font-scale)); color: #6b7488; line-height: 1.6;
}
.box-tip .el-icon { margin-top: 2px; color: #225ca6; flex-shrink: 0; }
.box-notice { margin-top: 10px; text-align: center; font-size: calc(11.5px * var(--ui-font-scale)); color: #c0655e; }

/* ---------- 响应式 ---------- */
@media (max-width: 1100px) {
  .login-header { padding: 22px 36px; }
  .login-main { padding: 0 36px 40px; }
  .hero-text h1 { font-size: calc(32px * var(--ui-font-scale)); }
  .login-card { flex-basis: 360px; }
}
@media (max-width: 900px) {
  .login-shell { min-height: 100vh; height: auto; }
  .header-side { display: none; }
  .login-main { flex-direction: column; justify-content: center; gap: 24px; padding: 30px 20px 70px; }
  .hero-text { text-align: center; }
  .hero-text h1 { font-size: calc(28px * var(--ui-font-scale)); }
  .hero-points { display: none; }
  .login-card { flex: none; width: 100%; max-width: 400px; }
  .slide-dots { left: 50%; transform: translateX(-50%); bottom: 20px; }
}
/* 小屏：品牌名与副标不换行，避免挤成多行 */
@media (max-width: 480px) {
  .login-header { padding: 14px 18px; }
  .brand-row { gap: 10px; }
  .brand-logo-img { height: 36px; }
  .brand-text h2 { font-size: calc(16px * var(--ui-font-scale)); white-space: nowrap; }
  .brand-text p { font-size: calc(10.5px * var(--ui-font-scale)); white-space: nowrap; }
  .hero-text h1 { font-size: calc(24px * var(--ui-font-scale)); letter-spacing: 1px; }
  .hero-sub { font-size: calc(13px * var(--ui-font-scale)); }
}
</style>
