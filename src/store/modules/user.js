import { defineStore } from 'pinia'
import { login as loginApi, getInfo, logout as logoutApi } from '@/api/login'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { encryptPassword } from '@/utils/crypto'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken() || '',
    name: '',
    nickName: '',
    avatar: '',
    roles: [],
    permissions: []
  }),
  actions: {
    async login(username, password) {
      // 密码用服务端公钥加密后再提交，避免明文出现在网络请求里
      const res = await loginApi({ username, password: await encryptPassword(password) })
      const token = res.token || (res.data && res.data.token)
      this.token = token
      setToken(token)
      return res
    },
    async getInfo() {
      const res = await getInfo()
      const data = res.data || {}
      const user = data.user || {}
      this.name = user.userName || ''
      this.nickName = user.nickName || ''
      this.avatar = user.avatar || ''
      this.roles = data.roles || []
      this.permissions = data.permissions || []
      localStorage.setItem('frame-permissions', JSON.stringify(this.permissions))
      localStorage.setItem('frame-roles', JSON.stringify(this.roles))
      return data
    },
    async logout() {
      try {
        await logoutApi()
      } catch (e) {
        // ignore
      }
      this.token = ''
      removeToken()
      /* 关键：清掉按角色生成的权限路由，否则下一个登录的账号会沿用上一个角色的
         菜单与「常用应用」卡片（路由表非空 → 守卫跳过重新生成）。
         整页跳转最稳妥，顺带清掉 router.addRoute 留下的动态路由。 */
      localStorage.removeItem('frame-permissions')
      localStorage.removeItem('frame-roles')
      window.location.replace((import.meta.env.BASE_URL || '/') + 'login')
    }
  }
})
