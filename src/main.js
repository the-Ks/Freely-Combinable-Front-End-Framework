import { createApp } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
// 函数式组件（ElMessage / ElMessageBox）不走模板编译器，需手动引入其样式
import 'element-plus/es/components/message/style/css'
import 'element-plus/es/components/message-box/style/css'

import '@/styles/index.scss'

import App from './App.vue'
import router from './router'
import permission from './directive/permission'
import { initTheme } from '@/theme'

// 先激活 Pinia：initTheme 现在委托给 settings store，必须在 store 可用之后调用
const pinia = createPinia()
setActivePinia(pinia)

// 先落地主题（读取上次选择），再挂载应用，避免首屏闪一下默认色
initTheme()

const app = createApp(App)

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(pinia)
app.use(router)
app.directive('permission', permission)

/* 全局错误兜底：组件树内的错误由 ErrorBoundary 处理，
   这里兜住捕获不到的（如异步组件加载失败），至少留下线索而不是静默白屏 */
app.config.errorHandler = (err, instance, info) => {
  // eslint-disable-next-line no-console
  console.error('[global error]', info, err)
}
app.config.warnHandler = (msg, instance, trace) => {
  // eslint-disable-next-line no-console
  console.warn('[vue warn]', msg, trace)
}

app.mount('#app')
