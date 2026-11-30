import request from '@/utils/request'

export function login(data) {
  return request({ url: '/login', method: 'post', data })
}

export function getInfo() {
  return request({ url: '/getInfo', method: 'get' })
}

export function getRouters() {
  return request({ url: '/getRouters', method: 'get' })
}

export function logout() {
  return request({ url: '/logout', method: 'post' })
}

/** 修改当前登录用户密码（校验原密码） */
export function updateOwnPwd(data) {
  return request({ url: '/system/user/profile/updatePwd', method: 'put', data })
}
