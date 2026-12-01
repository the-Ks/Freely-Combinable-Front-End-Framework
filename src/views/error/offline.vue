<template>
  <div class="error-page" style="text-align:center;padding-top:160px">
    <h1 style="font-size:calc(48px * var(--ui-font-scale));margin:0 0 12px;color:var(--retire-primary)">
      <svg viewBox="0 0 24 24" width="calc(48px * var(--ui-font-scale))" height="calc(48px * var(--ui-font-scale))" style="vertical-align:-10px">
        <path fill="currentColor" d="M12 3 2 20h20L12 3zm0 5 6.5 11h-13L12 8zm-1 3v4h2v-4h-2zm0 5v2h2v-2h-2z" />
      </svg>
    </h1>
    <p style="color:var(--retire-text-3)">网络连接已断开，请检查网络后重试</p>
    <div style="margin-top:6px">
      <el-button type="primary" :disabled="!online" @click="retry">重新连接</el-button>
      <el-button @click="goHome">返回首页</el-button>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const online = ref(navigator.onLine)

function onOnline() {
  online.value = true
}
function onOffline() {
  online.value = false
}

onMounted(() => {
  window.addEventListener('online', onOnline)
  window.addEventListener('offline', onOffline)
})
onBeforeUnmount(() => {
  window.removeEventListener('online', onOnline)
  window.removeEventListener('offline', onOffline)
})

// 网络恢复后自动回退到来源页
watch(online, (v) => {
  if (v) router.replace('/dashboard')
})

function retry() {
  router.replace('/dashboard')
}
function goHome() {
  router.push('/dashboard')
}
</script>
