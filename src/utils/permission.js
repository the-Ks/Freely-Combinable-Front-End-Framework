/**
 * 权限判断函数式出口：供 v-if / computed 使用。
 * 指令 v-permission 只能挂在元素上，判断逻辑复杂时用这个。
 *
 * @example
 * const canDelete = computed(() => hasPerm('demo:list:remove'))
 * <el-button v-if="canDelete">删除</el-button>
 */

/** 读取当前权限缓存（登录时写入 localStorage，刷新后仍可用） */
function readPermissions() {
  try {
    return JSON.parse(localStorage.getItem('frame-permissions') || '[]')
  } catch (e) {
    return []
  }
}

function readRoles() {
  try {
    return JSON.parse(localStorage.getItem('frame-roles') || '[]')
  } catch (e) {
    return []
  }
}

/** 是否拥有任一给定权限；'*:*:*' 为超管通配 */
export function hasPerm(value) {
  if (Array.isArray(value)) {
    if (!value.length) return true
    const perms = readPermissions()
    return value.some((p) => perms.includes('*:*:*') || perms.includes(p))
  }
  const perms = readPermissions()
  return perms.includes('*:*:*') || perms.includes(value)
}

/** 是否拥有任一给定角色 */
export function hasRole(value) {
  if (Array.isArray(value)) {
    if (!value.length) return true
    const roles = readRoles()
    return value.some((r) => roles.includes('admin') || roles.includes(r))
  }
  const roles = readRoles()
  return roles.includes('admin') || roles.includes(value)
}
