<template>
  <!-- 正常渲染时什么都不多渲染，避免影响布局 -->
  <slot v-if="!error" />
  <!-- 捕获到错误：降级卡片，提供重试 / 回工作台 / 复制详情 -->
  <div v-else class="err-boundary" role="alert">
    <div class="err-card">
      <div class="err-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="30" height="30">
          <path
            fill="currentColor"
            d="M12 2 1 21h22L12 2zm0 6 7.5 13h-15L12 8zm-1 4v4h2v-4h-2zm0 5v2h2v-2h-2z"
          />
        </svg>
      </div>
      <h3 class="err-title">页面出了点问题</h3>
      <p class="err-desc">
        这个页面渲染时发生错误，已为你保留导航。你可以重试，或者先回工作台处理别的事。
      </p>
      <p v-if="isDev" class="err-detail">{{ error }}</p>
      <p v-else class="err-detail">错误编号：{{ errorId }}</p>
      <div class="err-actions">
        <el-button size="small" type="primary" @click="retry">重试</el-button>
        <el-button size="small" @click="goHome">回工作台</el-button>
        <el-button size="small" text @click="copyError">复制错误详情</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onErrorCaptured, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'ErrorBoundary' })

const props = defineProps({
  /** 为 true 时不吞错误，继续向上抛（用于调试嵌套边界） */
  propagate: { type: Boolean, default: false }
})

const emit = defineEmits(['error', 'retry'])

const router = useRouter()
const error = ref(null)
const errorId = ref('')
const isDev = import.meta.env.DEV

// 返回 false 阻止错误继续向上冒泡，避免整站白屏
onErrorCaptured((err) => {
  error.value = err
  errorId.value = 'E' + Date.now().toString(36).toUpperCase()
  emit('error', { message: err?.message, id: errorId.value })
  return !props.propagate
})

function retry() {
  error.value = null
  errorId.value = ''
  emit('retry')
}

function goHome() {
  router.push('/dashboard')
}

async function copyError() {
  const text = `${errorId.value}\n${error.value?.stack || error.value?.message || ''}`
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('错误详情已复制')
  } catch (e) {
    ElMessage.warning('浏览器拒绝了剪贴板访问')
  }
}
</script>

<style scoped>
.err-boundary {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 320px;
  padding: 40px 20px;
}
.err-card {
  width: 100%;
  max-width: 460px;
  text-align: center;
  border: 1px solid var(--retire-border);
  border-radius: var(--retire-radius, 12px);
  background: var(--retire-surface);
  padding: 28px 26px 24px;
}
.err-icon {
  color: var(--retire-danger);
  margin-bottom: 10px;
}
.err-title {
  margin: 0 0 6px;
  font-size: calc(17px * var(--ui-font-scale));
  color: var(--retire-text-1);
}
.err-desc {
  margin: 0 0 12px;
  font-size: calc(13px * var(--ui-font-scale));
  line-height: 1.7;
  color: var(--retire-text-2);
}
.err-detail {
  margin: 0 0 16px;
  font-family: var(--retire-mono, ui-monospace, monospace);
  font-size: calc(11.5px * var(--ui-font-scale));
  line-height: 1.6;
  color: var(--retire-text-3);
  text-align: left;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 160px;
  overflow: auto;
  background: var(--retire-surface-2);
  border: 1px solid var(--retire-border);
  border-radius: 8px;
  padding: 10px 12px;
}
.err-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}
</style>
