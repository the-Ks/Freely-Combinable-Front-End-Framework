import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getToken } from '@/utils/auth'

const baseURL = import.meta.env.VITE_APP_BASE_API || '/prod-api'

const service = axios.create({
  baseURL,
  timeout: 30000
})

/* ---------------- 全局加载计数（P0-1） ----------------
 * 并发请求共享一个计数器：计数 > 0 时页面显示骨架/loading，
 * 计数归零才关闭，避免「后一个请求先回来就把 loading 关了」。
 * 页面用 useLoading() 订阅；轮询/埋点类请求传 silent: true 跳过。
 */
let pendingCount = 0
const loadingListeners = new Set()
let lastShowAt = 0
const SHOW_THROTTLE = 120 // ms：短时间内的开关抖动不通知，骨架不闪

function notifyLoading(active) {
  const now = Date.now()
  if (active && now - lastShowAt < SHOW_THROTTLE) return
  lastShowAt = now
  loadingListeners.forEach((fn) => fn(active))
}

export function subscribeLoading(fn) {
  loadingListeners.add(fn)
  fn(pendingCount > 0)
  return () => loadingListeners.delete(fn)
}

export function getPendingCount() {
  return pendingCount
}

/* ---------------- 请求取消（P1-7） ----------------
 * 每个请求挂一个 AbortController；路由切换时 abortInflight() 统一取消
 * 上一页未完成的请求，防止旧响应晚到覆盖新页面数据。
 */
const inflight = new Map() // signal -> controller

export function abortInflight() {
  inflight.forEach((ctrl) => ctrl.abort())
  inflight.clear()
}

function settle(config) {
  if (config.silent) return
  pendingCount = Math.max(0, pendingCount - 1)
  if (pendingCount === 0) notifyLoading(false)
  const ctrl = inflight.get(config.signal)
  if (ctrl) inflight.delete(config.signal)
}

/* ---------------- GET 重试（P1-7） ----------------
 * 只重试幂等 GET，且仅限网络错误 / 5xx；指数退避最多 2 次。
 */
const RETRIABLE = /^(ERR_NETWORK|ECONNABORTED|ERR_BAD_RESPONSE|5\d\d)$/

async function sendWithRetry(config) {
  let attempt = 0
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      return await service.request(config)
    } catch (err) {
      const retriable =
        attempt < 2 &&
        config.method === 'get' &&
        !config.__retried &&
        RETRIABLE.test(err.code || String(err.response?.status || err.message))
      if (!retriable) throw err
      attempt++
      config.__retried = true
      await new Promise((r) => setTimeout(r, 300 * Math.pow(2, attempt - 1)))
    }
  }
}

service.interceptors.request.use(config => {
  const token = getToken()
  if (token) {
    config.headers['Authorization'] = 'Bearer ' + token
  }
  if (!config.silent) {
    pendingCount++
    notifyLoading(true)
  }
  const ctrl = new AbortController()
  config.signal = ctrl.signal
  inflight.set(config.signal, ctrl)
  return config
}, error => Promise.reject(error))

service.interceptors.response.use(res => {
  const data = res.data
  if (data && typeof data === 'object' && 'code' in data) {
    if (data.code === 200) return data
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
    if (data.code === 403) {
      ElMessage.error(data.msg || '没有权限执行该操作')
      return Promise.reject(new Error(data.msg || '无权限'))
    }
    ElMessage.error(data.msg || '请求失败')
    return Promise.reject(new Error(data.msg || '请求失败'))
  }
  return data
}, error => {
  // 用户主动取消：静默处理，不弹错误提示
  if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
    return Promise.reject(error)
  }
  const status = error.response?.status
  const msg =
    status === 404 ? '请求的资源不存在' :
    status === 403 ? '没有访问权限' :
    status >= 500 ? '服务开小差了，请稍后重试' :
    error.code === 'ECONNABORTED' ? '请求超时，请检查网络' :
    error.message || '网络异常'
  ElMessage.error(msg)
  return Promise.reject(error)
})

// 包装 request：统一在请求 settle 后出队减计数（成功/失败/取消都走这里）
const rawRequest = service.request.bind(service)
service.request = function (config) {
  return sendWithRetry(config).finally(() => settle(config))
}

/** 若依风格：返回 rows */
export function page(url, params) {
  return service({ url, method: 'get', params }).then(res => ({
    rows: res.rows || [],
    total: res.total || 0
  }))
}

/** 统一上传封装：暴露进度回调，支持取消（P1-7） */
export function uploadFile(url, file, { onProgress, data = {}, silent = false } = {}) {
  const form = new FormData()
  form.append('file', file)
  Object.entries(data).forEach(([k, v]) => form.append(k, v))
  return service({
    url,
    method: 'post',
    data: form,
    silent,
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress && e.total) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }
  })
}

export default service
