import { reactive, ref } from 'vue'
import { page as pageRequest } from '@/utils/request'

/**
 * 列表页通用状态机：loading / list / total / query / fetch / reset。
 * 真实后端：fetch 直接传 API 函数即可；演示页可传本地适配器。
 *
 * @param {Function} fetchFn 返回 { rows, total }（兼容 request.page 的形状）
 * @param {Object}   opts
 *   - immediate: 挂载即拉取（默认 true）
 *   - queryKey:  参与请求的筛选字段（用于自动重置页码）
 *
 * @example
 * const { loading, list, total, query, fetch, reset } = useTable(
 *   (q) => page('/demo/list', q)
 * )
 */
export function useTable(fetchFn, opts = {}) {
  const loading = ref(false)
  const list = ref([])
  const total = ref(0)
  const query = reactive(Object.assign({ pageNum: 1, pageSize: 10 }, opts.query || {}))
  const sort = reactive({ prop: '', order: '' }) // order: 'ascending' | 'descending'

  let requestId = 0

  async function fetch() {
    const id = ++requestId
    loading.value = true
    try {
      const params = { ...query }
      if (sort.prop) {
        params.orderBy = sort.prop
        params.orderDir = sort.order === 'ascending' ? 'asc' : 'desc'
      }
      const res = await fetchFn(params)
      // 竞态保护：只认最后一次请求的结果
      if (id !== requestId) return
      list.value = res.rows || []
      total.value = res.total || 0
    } finally {
      if (id === requestId) loading.value = false
    }
  }

  /** 筛选变化：回到第一页再拉 */
  function reset(extra = {}) {
    query.pageNum = 1
    Object.assign(query, extra)
    return fetch()
  }

  /** 排序变化：由 el-table 的 sort-change 事件驱动 */
  function onSortChange({ prop, order }) {
    sort.prop = prop || ''
    sort.order = order || ''
    query.pageNum = 1
    fetch()
  }

  if (opts.immediate !== false) fetch()

  return { loading, list, total, query, sort, fetch, reset, onSortChange }
}
