import { onBeforeUnmount, ref } from 'vue'
import { subscribeLoading } from '@/utils/request'

/**
 * 订阅全局请求计数：任一非 silent 请求进行中即为 true。
 * 页面用它驱动骨架屏（v-if="loading" 显示骨架，v-else 显示内容），
 * 组件卸载时自动退订，不会泄漏。
 *
 * @example
 * const loading = useLoading()
 * const rows = ref([])
 * onMounted(async () => { rows.value = await fetchList() })
 */
export function useLoading(initial = false) {
  const loading = ref(initial)
  const unsubscribe = subscribeLoading((active) => {
    loading.value = active
  })
  onBeforeUnmount(unsubscribe)
  return loading
}
