<template>
  <div style="text-align:center;padding-top:160px">
    <h1 style="font-size:calc(72px * var(--ui-font-scale));margin:0;color:var(--retire-primary)">404</h1>
    <p style="color:#909399">抱歉，您访问的页面不存在</p>
    <div style="margin-top:6px">
      <el-button type="primary" @click="goHome">返回首页</el-button>
      <el-button link @click="relogin">重新登录</el-button>
    </div>
  </div>
</template>

<script setup>
import { getToken, removeToken } from '@/utils/auth'

const BASE = import.meta.env.BASE_URL || '/'

/* 有登录态回首页、没有就直接去登录页；都用整页跳转，
   重新加载应用重走鉴权，避免 SPA 内部被兜底路由又送回 404。 */
function goHome() {
  window.location.href = getToken() ? BASE : BASE + 'login'
}

/* 登录态可能已过期，清掉再进登录页，避免守卫拿着旧 token 反复失败 */
function relogin() {
  removeToken()
  window.location.href = BASE + 'login'
}
</script>
