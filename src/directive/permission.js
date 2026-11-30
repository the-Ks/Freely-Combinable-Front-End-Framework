/**
 * 简化版权限指令（v-permission="'retire:person:list'"）
 * 当前后端对所有登录用户返回 *:*:*，指令默认放行
 */
export default {
  mounted(el, binding) {
    const value = binding.value
    const permissions = JSON.parse(localStorage.getItem('frame-permissions') || '[]')
    if (value && value instanceof Array && value.length > 0) {
      const has = permissions.some(p => p === '*:*:*' || value.includes(p))
      if (!has) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
  }
}
