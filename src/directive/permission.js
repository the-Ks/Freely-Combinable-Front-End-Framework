/**
 * 权限指令 v-permission="'demo:list:remove'" 或 v-permission="['a','b']"
 *
 * 与旧版差异：
 * 1. 旧版只在 mounted 里 removeChild —— 权限变化后不恢复，且不可逆；
 *    现改为 mounted + updated 双钩子，用 style.display 控制（可逆）。
 * 2. 加 .disable 修饰符：不禁用元素，只置灰（保留占位，避免布局跳动）。
 */
import { hasPerm } from '@/utils/permission'

function apply(el, binding) {
  const value = binding.value
  if (!value) return
  const ok = hasPerm(value)
  if (binding.modifiers.disable) {
    // 置灰但保留元素：aria-disabled 同步给读屏软件
    el.style.opacity = ok ? '' : '0.45'
    el.disabled = !ok
    if (!ok) {
      el.style.pointerEvents = 'none'
      el.setAttribute('aria-disabled', 'true')
    } else {
      el.style.pointerEvents = ''
      el.removeAttribute('aria-disabled')
    }
    return
  }
  el.style.display = ok ? '' : 'none'
  if (!ok) el.setAttribute('aria-hidden', 'true')
  else el.removeAttribute('aria-hidden')
}

export default {
  mounted(el, binding) {
    apply(el, binding)
  },
  updated(el, binding) {
    apply(el, binding)
  }
}
