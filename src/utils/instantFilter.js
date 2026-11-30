/**
 * 筛选即时生效（列表页通用）
 *
 * 用法：
 *   const { onFilterInput, onFilterChange } = useInstantFilter(getList, query)
 *
 * 模板：
 *   <el-input @input="onFilterInput" @clear="onFilterChange" />
 *   <el-select @change="onFilterChange" />
 *
 * 下拉选完立即查；文本输入防抖 400ms，避免每敲一个字都请求。
 * 条件变化时把 pageNum 重置为 1，否则停在第 N 页会看到空列表。
 */
export function useInstantFilter(getList, query, delay = 400) {
  let timer = null

  const resetPage = () => {
    if (query && Object.prototype.hasOwnProperty.call(query, 'pageNum')) {
      query.pageNum = 1
    }
  }

  const onFilterInput = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      resetPage()
      getList()
    }, delay)
  }

  const onFilterChange = () => {
    clearTimeout(timer)
    resetPage()
    getList()
  }

  return { onFilterInput, onFilterChange }
}
