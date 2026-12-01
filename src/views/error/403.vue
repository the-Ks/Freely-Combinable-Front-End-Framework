<template>
  <div class="error-page" style="text-align:center;padding-top:160px">
    <h1 style="font-size:calc(72px * var(--ui-font-scale));margin:0;color:var(--retire-primary)">403</h1>
    <p style="color:var(--retire-text-3)">抱歉，您没有权限访问该页面</p>
    <div style="margin-top:6px">
      <el-button type="primary" @click="goHome">返回首页</el-button>
      <el-button link @click="relogin">重新登录</el-button>
    </div>
  </div>
</template>

<script setup>
import { getToken, removeToken } from '@/utils/auth'

const BASE = import.meta.env.BASE_URL || '/'

/* 有登录态回首页、没有就直接去登录页；都用整页跳转，重走鉴权 */
function goHome() {
  window.location.href = getToken() ? BASE : BASE + 'login'
}

/* 登录态可能已过期，清掉再进登录页 */
function relogin() {
  removeToken()
  window.location.href = BASE + 'login'
}
</script>
