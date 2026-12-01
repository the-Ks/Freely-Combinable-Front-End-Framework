import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { mockApiPlugin } from './mock/index.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const server = env.VITE_APP_SERVER || 'http://localhost:8080'
  // 目标为裸 Spring Boot（本机直连）时必须剥掉 /prod-api 前缀，
  // 否则后端收到的是 /prod-api/xxx，与 Controller 路径、Security 放行规则都不匹配（表现为 401）。
  // 目标为已做反向代理的 nginx（如 172.16.0.58）时保留前缀原样转发。
  const bareBackend = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(server)
  const port = Number(env.VITE_APP_PORT || 1024)
  // Mock 演示模式：框架自带假后端，零外部依赖即可登录看全流程。
  // 接真实后端时把 .env.development 的 VITE_APP_MOCK 改为 'false' 并填 VITE_APP_SERVER。
  const useMock = (env.VITE_APP_MOCK || 'true').trim() === 'true'
  // 生产环境 VITE_APP_BASE_API 为空：不能生成空 key 的代理规则，
  // 否则 preview 会把所有静态资源请求也转发到后端，页面打不开。
  const baseApi = (env.VITE_APP_BASE_API || '').trim()
  const proxy = {}
  if (baseApi && !useMock) {
    proxy[baseApi] = {
      target: server,
      changeOrigin: true,
      ws: true,
      rewrite: bareBackend
        ? (p) => p.replace(new RegExp('^' + baseApi), '')
        : undefined
    }
  }
  return {
    base: '/',
    // 按端口隔离预构建缓存：同时启动多个 dev server 时不会互相覆盖 deps，
    // 避免出现 504 (Outdated Optimize Dep) 与动态路由加载失败
    cacheDir: 'node_modules/.vite-' + port,
    // 启动时扫描全部页面，提前发现按需引入的 Element Plus 组件依赖，
    // 防止运行中重新预构建依赖导致已发出的请求失效
    optimizeDeps: {
      entries: ['index.html', 'src/views/**/*.vue']
    },
    plugins: [
      vue(),
      AutoImport({ resolvers: [ElementPlusResolver()] }),
      Components({ resolvers: [ElementPlusResolver()] }),
      ...(useMock ? [mockApiPlugin()] : [])
    ],
    resolve: {
      alias: { '@': path.resolve(__dirname, 'src') }
    },
    server: {
      host: '0.0.0.0',
      port,
      open: false,
      // 预转换所有视图，首次进入动态路由页面时不再触发新的依赖优化
      warmup: { clientFiles: ['./src/views/**/*.vue'] },
      proxy
    },
    build: {
      chunkSizeWarningLimit: 1500,
      // /vendor 拆分：vue 系、element-plus、echarts 各自独立成块，
      // 长期缓存命中率更高，也便于定位体积问题
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router', 'pinia'],
            'element-plus': ['element-plus', '@element-plus/icons-vue'],
            echarts: ['echarts']
          }
        }
      }
    },
    test: {
      environment: 'node',
      include: ['tests/**/*.test.js']
    }
  }
})
