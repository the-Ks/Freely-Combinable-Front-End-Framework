<template>
  <div class="error-page" style="text-align:center;padding-top:160px">
    <h1 style="font-size:calc(72px * var(--ui-font-scale));margin:0;color:var(--retire-primary)">500</h1>
    <p style="color:var(--retire-text-3)">服务开小差了，请稍后重试</p>
    <div style="margin-top:6px">
      <el-button type="primary" @click="retry">重试</el-button>
      <el-button @click="goHome">返回首页</el-button>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const failed = ref(false)

/* 断网恢复后自动重试一次：直接刷新当前路由 */
onMounted(async () => {
  if (!navigator.onLine) {
    await new Promise((r) => setTimeout(r, 3000))
    if (navigator.onLine) router.replace({ path: route.fullPath })
    else failed.value = true
  }
})

function retry() {
  router.replace({ path: route.fullPath })
}

function goHome() {
  router.push('/dashboard')
}
</script>
