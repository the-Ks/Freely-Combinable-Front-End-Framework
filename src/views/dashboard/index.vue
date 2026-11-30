<template>
  <div class="framework-home">
    <div class="hero">
      <div class="hero-title">欢迎使用前端框架</div>
      <div class="hero-sub">Vue3 + Vite + Element Plus + Pinia · 开箱即用的管理后台骨架</div>
    </div>

    <div class="feature-grid">
      <div v-for="(item, i) in features" :key="item.title" class="feature-card" :style="{ '--delay': i * 60 + 'ms' }">
        <div class="feature-index">{{ String(i + 1).padStart(2, '0') }}</div>
        <div class="feature-title">{{ item.title }}</div>
        <div class="feature-desc">{{ item.desc }}</div>
      </div>
    </div>

    <div class="tip">
      菜单由后端 <code>/getRouters</code> 动态生成；页面组件放在 <code>src/views</code> 下，菜单里的组件路径与文件名对应即可自动加载。
    </div>
  </div>
</template>

<script setup>
const features = [
  { title: '登录与鉴权', desc: 'Token 持久化、路由守卫、RSA 加密登录、自动清理失效登录态' },
  { title: '动态路由', desc: '后端下发菜单，前端自动映射视图组件，内置 404 兜底' },
  { title: '主题引擎', desc: '多套配色 / 字体 / 形态三轴独立切换，令牌统一由 CSS 变量驱动' },
  { title: '请求封装', desc: 'Axios 拦截器、统一错误处理、企业级接口前缀配置' },
  { title: '通用组件', desc: '图表封装、文件上传、权限指令，可直接复用或替换' },
  { title: '适老化适配', desc: '明度阶梯、对比度与字体缩放预设，兼顾可读性与视觉舒适' }
]
</script>

<style scoped>
.framework-home { padding: 4px 0 12px; }
.hero {
  padding: 28px 32px;
  border-radius: 16px;
  background: linear-gradient(120deg, var(--retire-primary, #225ca6), #122a4e);
  color: #fff;
  box-shadow: 0 12px 28px rgba(18, 42, 78, .18);
}
.hero-title { font-size: 26px; font-weight: 700; letter-spacing: 1px; }
.hero-sub { margin-top: 8px; font-size: 14px; opacity: .88; }

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
  margin-top: 20px;
}
.feature-card {
  padding: 20px;
  border-radius: 14px;
  background: var(--retire-surface, #fff);
  border: 1px solid var(--retire-border, #e5e7eb);
  box-shadow: 0 4px 14px rgba(15, 23, 42, .05);
  transition: transform .2s, box-shadow .2s;
}
.feature-card:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(15, 23, 42, .1); }
.feature-index { font-size: 12px; font-weight: 700; color: var(--retire-primary, #225ca6); letter-spacing: 2px; }
.feature-title { margin-top: 8px; font-size: 17px; font-weight: 600; color: var(--retire-text1, #1f2937); }
.feature-desc { margin-top: 8px; font-size: 13px; line-height: 1.7; color: var(--retire-text2, #6b7280); }

.tip {
  margin-top: 20px;
  padding: 14px 18px;
  border-radius: 10px;
  background: rgba(34, 92, 166, .06);
  color: var(--retire-text2, #6b7280);
  font-size: 13px;
  line-height: 1.8;
}
.tip code {
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(34, 92, 166, .12);
  color: var(--retire-primary, #225ca6);
}

@media (max-width: 700px) {
  .hero { padding: 20px; }
  .hero-title { font-size: 21px; }
}
</style>
