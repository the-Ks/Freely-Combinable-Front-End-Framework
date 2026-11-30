import JSEncrypt from 'jsencrypt'
import request from '@/utils/request'

/**
 * 登录密码加密：从服务端取 RSA 公钥，加密「密码的 base64」后提交。
 *
 * 与后端约定：
 *   GET /login/publicKey  → { data: { publicKey: '-----BEGIN PUBLIC KEY-----...' } }
 *   提交的 password 为 RSA 加密后的 base64 串，服务端用私钥解密后再做 BCrypt 校验。
 *
 * 公钥只取一次并缓存；并发登录时共用同一个请求，避免重复拉取。
 */

let publicKey = ''
let pending = null

/** 密码先按 UTF-8 转 base64，避免中文/特殊字符在 RSA 加密时被截断 */
function toBase64(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return btoa(binary)
}

function fetchPublicKey() {
  if (publicKey) return Promise.resolve(publicKey)
  if (!pending) {
    pending = request({ url: '/login/publicKey', method: 'get' })
      .then((res) => {
        publicKey = (res && res.data && res.data.publicKey) || (res && res.publicKey) || ''
        return publicKey
      })
      .finally(() => {
        pending = null
      })
  }
  return pending
}

export async function encryptPassword(password) {
  if (!password) return password

  const key = await fetchPublicKey()
  if (!key) {
    throw new Error('密码加密公钥获取失败，请刷新页面后重试')
  }

  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(key)
  const encrypted = encryptor.encrypt(toBase64(password))
  if (!encrypted) {
    throw new Error('密码加密失败，请刷新页面后重试')
  }
  return encrypted
}
