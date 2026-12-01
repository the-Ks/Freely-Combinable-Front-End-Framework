/**
 * 框架自带 Mock 服务（仅开发模式启用）
 *
 *  purpose：让框架零外部依赖即可跑通「登录 → 动态菜单 → 页面」全流程。
 *  接入真实后端时：把 .env.development 的 VITE_APP_MOCK 改为 'false'，
 *  并填写 VITE_APP_SERVER 即可，前端代码无需任何改动。
 *
 *  特性：
 *  - 复用真实后端的 RSA 加密契约（公钥接口 + 私钥解密），不绕过加密逻辑
 *  - 演示账号：demo / 123456
 *  - 菜单结构演示「一级页面 + 嵌套子菜单」两种形态
 */

import { generateKeyPairSync, privateDecrypt, constants } from 'node:crypto'

// 服务启动时生成一对密钥；重启后旧 token 自然失效，不影响演示
const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
})

const DEMO_USER = { username: 'demo', password: '123456' }
const TOKEN = 'frame-mock-token'

/** 解密前端提交的密码：JSEncrypt 用 PKCS#1 v1.5 加密的是 base64(明文) */
function decryptPassword(cipherText) {
  try {
    const buf = Buffer.from(cipherText, 'base64')
    const base64 = privateDecrypt(
      { key: privateKey, padding: constants.RSA_PKCS1_PADDING },
      buf
    ).toString('utf8')
    return Buffer.from(base64, 'base64').toString('utf8')
  } catch (e) {
    return null
  }
}

/**
 * 演示菜单：component 对应 src/views 下的相对路径，框架会自动映射为路由组件。
 *
 * 结构刻意做成真实后台的样子：四个导航分组各带 2~3 个业务页，
 * 页面以「K科技企业内部信息管理平台」为演示场景，菜单用员工台账、入职登记等业务名；页面内的筛选、表格、
 * 表单、图表、上传、消息中心都是完整可点的，接真实后端时只需换数据。
 */
const ROUTERS = [
  {
    name: 'Dashboard',
    path: 'dashboard',
    component: 'dashboard/index',
    hidden: false,
    meta: { title: '工作台', icon: 'House' }
  },
  {
    name: 'Nav1',
    path: 'nav1',
    component: 'Layout',
    redirect: 'noRedirect',
    alwaysShow: true,
    meta: { title: '人事管理', icon: 'Menu' },
    children: [
      {
        name: 'PageList',
        path: 'list',
        component: 'page/list',
        meta: { title: '员工台账', icon: 'Tickets' }
      },
      {
        name: 'PageForm',
        path: 'form',
        component: 'page/form',
        meta: { title: '入职登记', icon: 'EditPen' }
      }
    ]
  },
  {
    name: 'Nav2',
    path: 'nav2',
    component: 'Layout',
    redirect: 'noRedirect',
    alwaysShow: true,
    meta: { title: '档案管理', icon: 'Menu' },
    children: [
      {
        name: 'PageDetail',
        path: 'detail',
        component: 'page/detail',
        meta: { title: '员工档案', icon: 'Document' }
      },
      {
        name: 'PageAnalysis',
        path: 'analysis',
        component: 'page/analysis',
        meta: { title: '人力数据', icon: 'DataLine' }
      }
    ]
  },
  {
    name: 'Nav3',
    path: 'nav3',
    component: 'Layout',
    redirect: 'noRedirect',
    alwaysShow: true,
    meta: { title: '行政办公', icon: 'Menu' },
    children: [
      {
        name: 'PageContent',
        path: 'content',
        component: 'page/content',
        meta: { title: '通知公告', icon: 'Picture' }
      },
      {
        name: 'PageSetting',
        path: 'setting',
        component: 'page/setting',
        meta: { title: '系统设置', icon: 'Setting' }
      }
    ]
  },
  {
    name: 'Nav4',
    path: 'nav4',
    component: 'Layout',
    redirect: 'noRedirect',
    alwaysShow: true,
    meta: { title: '协同办公', icon: 'Menu' },
    children: [
      {
        name: 'PageEditor',
        path: 'editor',
        component: 'page/editor',
        meta: { title: '公告编辑', icon: 'EditPen' }
      },
      {
        name: 'PageUpload',
        path: 'upload',
        component: 'page/upload',
        meta: { title: '附件归档', icon: 'UploadFilled' }
      },
      {
        name: 'PageMessage',
        path: 'message',
        component: 'page/message',
        meta: { title: '消息中心', icon: 'ChatDotRound' }
      }
    ]
  },
  {
    name: 'Demo',
    path: 'demo',
    component: 'Layout',
    redirect: 'noRedirect',
    alwaysShow: true,
    meta: { title: '框架示例', icon: 'Star' },
    children: [
      {
        name: 'DemoComponents',
        path: 'components',
        component: 'demo/components',
        meta: { title: '组件示例', icon: 'Grid' }
      },
      {
        name: 'DemoTheme',
        path: 'theme',
        component: 'demo/theme',
        meta: { title: '主题预览', icon: 'Brush' }
      }
    ]
  },
  {
    /* 使用文档：人阅版 / AI版 / 接口说明三份文档同源，覆盖全部功能供取舍 */
    name: 'Docs',
    path: 'docs',
    component: 'docs/index',
    meta: { title: '使用文档', icon: 'Notebook' }
  },
  {
    /* 放在菜单最后：框架自身的所有调节项都收在这一页，
       顶栏不再放齿轮与调色盘，调节时也不会遮住页面内容 */
    name: 'FrameworkTune',
    path: 'framework/tune',
    component: 'framework/tune',
    meta: { title: '框架调节', icon: 'SetUp' }
  }
]

const INFO = {
  user: {
    userName: 'demo',
    nickName: '演示账号',
    avatar: ''
  },
  roles: ['demo'],
  permissions: ['*:*:*']
}

function json(res, data, code = 200, msg = '操作成功') {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify({ code, msg, data }))
}

/**
 * 作为 Vite 插件使用：拦截 /prod-api 下所有接口
 */
export function mockApiPlugin() {
  return {
    name: 'framework-mock-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || '').split('?')[0]
        const prefix = '/prod-api'
        if (!url.startsWith(prefix)) return next()

        const path = url.slice(prefix.length)
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

        // 公钥接口（无需登录）
        if (path === '/login/publicKey' && req.method === 'GET') {
          return json(res, { publicKey })
        }

        // 登录：解密后校验演示账号
        if (path === '/login' && req.method === 'POST') {
          let body = ''
          try {
            for await (const chunk of req) body += chunk
            const { username, password } = JSON.parse(body || '{}')
            const plain = decryptPassword(password || '')
            if (username === DEMO_USER.username && plain === DEMO_USER.password) {
              return json(res, { token: TOKEN })
            }
            return json(res, null, 500, '用户名或密码错误（演示账号：demo / 123456）')
          } catch (e) {
            return json(res, null, 500, '请求格式错误')
          }
        }

        // Token 校验：演示模式只认固定 token
        const auth = req.headers.authorization || ''
        if (!auth.includes(TOKEN)) {
          return json(res, null, 401, '登录状态已过期，请重新登录')
        }

        if (path === '/getInfo' && req.method === 'GET') return json(res, INFO)
        if (path === '/getRouters' && req.method === 'GET') return json(res, ROUTERS)
        if (path === '/logout' && req.method === 'POST') return json(res, null)

        // 修改密码：演示模式直接返回成功
        if (path.includes('/updatePwd') && req.method === 'PUT') return json(res, null)

        // 其他接口统一返回空列表，避免演示页报错
        return json(res, { rows: [], total: 0 })
      })
    }
  }
}
