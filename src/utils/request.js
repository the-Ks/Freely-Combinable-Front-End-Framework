import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getToken } from '@/utils/auth'

const baseURL = import.meta.env.VITE_APP_BASE_API || '/prod-api'

const service = axios.create({
  baseURL,
  timeout: 30000
})

service.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers['Authorization'] = 'Bearer ' + token
  }
  return config
}, error => Promise.reject(error))

service.interceptors.response.use(res => {
  const data = res.data
  if (data && typeof data === 'object' && 'code' in data) {
    if (data.code === 200) {
      return data
    }
    if (data.code === 401) {
      ElMessageBox.confirm('登录状态已过期，请重新登录', '系统提示', {
        confirmButtonText: '重新登录',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        localStorage.removeItem('frame-token')
        location.href = '/login'
      })
      return Promise.reject(new Error(data.msg || '登录已过期'))
    }
    ElMessage.error(data.msg || '请求失败')
    return Promise.reject(new Error(data.msg || '请求失败'))
  }
  return data
}, error => {
  ElMessage.error(error.message || '网络异常')
  return Promise.reject(error)
})

/** 若依风格：返回 rows */
export function page(url, params) {
  return service({ url, method: 'get', params }).then(res => ({
    rows: res.rows || [],
    total: res.total || 0
  }))
}

export default service
