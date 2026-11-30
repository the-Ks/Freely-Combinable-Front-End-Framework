/**
 * 口令复杂度校验（与后端 PasswordPolicy 保持一致，用于表单即时提示）
 * 等保 2.0 三级：长度 8-20 位，四类字符至少三类，不得含账号名、弱口令、连续字符
 */
const WEAK = ['12345678', '123456789', '1234567890', '87654321', 'password', 'passw0rd',
  'admin123', 'admin@123', 'qwerty123', 'abc12345', 'a1234567', '11111111', '88888888',
  'iloveyou', 'welcome1']

export const PASSWORD_TIP = '密码须为 8-20 位，且包含大写字母、小写字母、数字、特殊字符中的至少三种，不得包含账号名或连续字符'

function hasRepeat(s, len) {
  for (let i = 0; i + len <= s.length; i++) {
    let same = true
    for (let j = 1; j < len; j++) {
      if (s[i + j] !== s[i]) { same = false; break }
    }
    if (same) return true
  }
  return false
}

function hasSequence(s, len) {
  for (let i = 0; i + len <= s.length; i++) {
    let asc = true
    let desc = true
    for (let j = 1; j < len; j++) {
      const prev = s.charCodeAt(i + j - 1)
      const cur = s.charCodeAt(i + j)
      if (cur - prev !== 1) asc = false
      if (prev - cur !== 1) desc = false
    }
    if (asc || desc) return true
  }
  return false
}

/** 通过返回空字符串，不通过返回提示语 */
export function checkPassword(password, userName) {
  if (!password) return '密码不能为空'
  if (password.length < 8 || password.length > 20) return '密码长度须为 8-20 位'
  if (/\s/.test(password)) return '密码不能包含空格'
  let kinds = 0
  if (/[A-Z]/.test(password)) kinds++
  if (/[a-z]/.test(password)) kinds++
  if (/[0-9]/.test(password)) kinds++
  if (/[^A-Za-z0-9]/.test(password)) kinds++
  if (kinds < 3) return '密码须包含大写字母、小写字母、数字、特殊字符中的至少三种'
  if (userName && password.toLowerCase().includes(userName.toLowerCase())) return '密码不能包含账号名'
  if (WEAK.includes(password.toLowerCase())) return '密码过于简单，请更换更复杂的密码'
  if (hasRepeat(password, 3)) return '密码不能包含连续 3 个及以上相同字符'
  if (hasSequence(password, 3)) return '密码不能包含 3 位及以上连续字符（如 123、abc）'
  return ''
}
