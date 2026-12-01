import { ref } from 'vue'

/**
 * 模块级单例的渲染 key：用于「刷新当前标签」与「错误边界重试」。
 * 改变 key 后 AppMain 的 :key 随之变化，keep-alive 会重建该页组件。
 * 模块作用域单例而非组件内 state：多个组件（AppMain / TagsView / ErrorBoundary）共享。
 */
const renderKey = ref(0)

export function useRenderKey() {
  return renderKey
}

export function bumpRenderKey() {
  renderKey.value += 1
}
