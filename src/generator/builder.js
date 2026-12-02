/**
 * 成品工程生成器（纯函数层，不碰浏览器 API）
 *
 * 输入当前仓库的源码文本 + 当前框架配置，输出一套可独立运行的前端工程：
 * - 配置固化到 src/config/baked.js，不再读写 localStorage；
 * - 删除悬浮调节器、完整调节页、主题推荐等所有「可调」入口；
 * - 只保留启用中的工作台模块与业务页面；
 * - 成品内不含生成器本身，后续修改只能改代码。
 */

import {
  LAYOUTS,
  PALETTES,
  FONTS,
  SKINS,
  MODES,
  DENSITIES,
  MOTIONS,
  RADIUSES,
  SIDEBAR_THEMES,
  TAGS_STYLES,
  CONTENT_WIDTHS,
  MODULE_REGISTRY,
  normalizeConfig
} from '../config/framework.js'

const WIDGET_FILES = {
  welcome: 'WelcomeWidget.vue',
  quick: 'QuickEntryWidget.vue',
  stats: 'StatWidget.vue',
  chart: 'ChartWidget.vue',
  notice: 'NoticeWidget.vue',
  todo: 'TodoWidget.vue',
  schedule: 'ScheduleWidget.vue',
  project: 'ProjectWidget.vue',
  recent: 'RecentWidget.vue',
  docs: 'DocWidget.vue',
  system: 'SystemWidget.vue',
  themeTip: 'ThemeTipWidget.vue'
}

/** 成品里不保留的目录：调节器、调节页、演示页、文档页、生成器自身 */
const DROP_PREFIXES = [
  'src/components/FrameworkSettings/',
  'src/views/framework/',
  'src/views/demo/',
  'src/views/docs/',
  'src/generator/'
]

const FALLBACK_LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#3b82f6"/>
      <stop offset="1" stop-color="#1e40af"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#g)"/>
  <path d="M22 15h24v7H30v9h14v7H30v11h-8z" fill="#fff"/>
</svg>
`

function nameOf(list, id) {
  return (list.find((x) => x.id === id) || {}).name || id
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function stampOf(date) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(
    date.getMinutes()
  )}`
}

function humanTime(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`
}

/** 删掉 mock 菜单里指定的路由对象（按 name 定位，做括号配对，避免误伤相邻项） */
function removeRouteObject(source, routeName) {
  const marker = `name: '${routeName}'`
  const idx = source.indexOf(marker)
  if (idx < 0) return source

  const start = source.lastIndexOf('{', idx)
  if (start < 0) return source

  let depth = 0
  let i = start
  for (; i < source.length; i++) {
    const ch = source[i]
    if (ch === '{') depth += 1
    else if (ch === '}') {
      depth -= 1
      if (depth === 0) break
    }
  }
  if (depth !== 0) return source

  let end = i + 1
  while (end < source.length && /\s/.test(source[end])) end += 1
  if (source[end] === ',') {
    end += 1
    while (end < source.length && /\s/.test(source[end])) end += 1
  }
  return source.slice(0, start) + source.slice(end)
}

function buildDashboard(frozen) {
  const enabled = frozen.modules.filter((m) => m.enabled && m.id !== 'themeTip')

  const imports = enabled
    .map((m) => {
      const file = WIDGET_FILES[m.id]
      const component = file.replace(/\.vue$/, '')
      return `import ${component} from '@/components/DashboardWidgets/${file}'`
    })
    .join('\n')

  const entries = enabled
    .map((m) => {
      const component = WIDGET_FILES[m.id].replace(/\.vue$/, '')
      return `  ${m.id}: ${component}`
    })
    .join(',\n')

  const importBlock = imports
    ? `import { useSettingsStore } from '@/store/modules/settings'\n${imports}`
    : `import { useSettingsStore } from '@/store/modules/settings'`

  const mapBlock = entries ? `const widgetMap = {\n${entries}\n}` : 'const widgetMap = {}'

  return `<template>
  <div class="widget-board">
    <div class="board-bar">
      <div>
        <div class="board-title">工作台</div>
        <div class="board-sub">{{ settings.summary }} · {{ settings.enabledModules.length }} 个模块</div>
      </div>
    </div>

    <div v-if="settings.enabledModules.length" class="widget-grid">
      <section
        v-for="m in settings.enabledModules"
        :key="m.id"
        class="widget-wrap"
        :class="\`span-\${m.span}\`"
      >
        <component :is="widgetMap[m.id]" />
      </section>
    </div>

    <el-empty v-else description="工作台暂无模块" :image-size="90" />
  </div>
</template>

<script setup>
defineOptions({ name: 'DashboardPage' })
${importBlock}

const settings = useSettingsStore()
${mapBlock}
</script>

<style scoped>
.widget-board {
  padding: 2px 0 16px;
}
.board-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.board-title {
  font-family: var(--retire-font-title);
  letter-spacing: var(--retire-title-ls);
  font-size: calc(18px * var(--ui-font-scale));
  font-weight: 700;
  color: var(--retire-text-1);
}
.board-sub {
  margin-top: 4px;
  font-size: calc(11.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}

.widget-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 14px;
  align-items: start;
}
.span-4 {
  grid-column: span 4;
}
.span-6 {
  grid-column: span 6;
}
.span-8 {
  grid-column: span 8;
}
.span-12 {
  grid-column: span 12;
}

.widget-wrap {
  position: relative;
  min-width: 0;
}
.widget-wrap :deep(.widget-card) {
  height: 100%;
}

@media (max-width: 1100px) {
  .span-4,
  .span-6,
  .span-8 {
    grid-column: span 12;
  }
}
</style>
`
}

function buildBaked(frozen, meta) {
  const descriptors = {
    layout: nameOf(LAYOUTS, frozen.layout),
    palette: nameOf(PALETTES, frozen.palette),
    font: nameOf(FONTS, frozen.font),
    skin: nameOf(SKINS, frozen.skin),
    mode: nameOf(MODES, frozen.mode),
    density: nameOf(DENSITIES, frozen.density),
    radius: nameOf(RADIUSES, frozen.radius),
    motion: nameOf(MOTIONS, frozen.motion),
    sidebarTheme: nameOf(SIDEBAR_THEMES, frozen.sidebarTheme),
    tagsStyle: nameOf(TAGS_STYLES, frozen.tagsStyle),
    contentWidth: nameOf(CONTENT_WIDTHS, frozen.contentWidth)
  }

  return `/**
 * 固化配置 —— 由框架调节器在 ${meta.generatedAt} 导出
 *
 * 这套工程没有「框架调节」入口，界面不可调节。
 * 需要修改壳层、配色、字体、模块时，改这里的值后重启开发服务即可；
 * 更复杂的改动（新增壳层、改样式）直接改 src/layout 与 src/styles 下的代码。
 */
export const BAKED_CONFIG = ${JSON.stringify(frozen, null, 2)}

export const BAKED_META = ${JSON.stringify(
    {
      generatedAt: meta.generatedAt,
      layout: frozen.layout,
      layoutName: descriptors.layout,
      palette: frozen.palette,
      paletteName: descriptors.palette,
      moduleCount: frozen.modules.filter((m) => m.enabled && m.id !== 'themeTip').length,
      descriptors
    },
    null,
    2
  )}
`
}

function buildReadme(frozen, meta) {
  const enabled = frozen.modules.filter((m) => m.enabled && m.id !== 'themeTip')
  const moduleNames = enabled
    .map((m) => {
      const info = MODULE_REGISTRY.find((x) => x.id === m.id)
      return `- ${info ? info.name : m.id}（${m.span}/12）`
    })
    .join('\n')

  const rows = [
    ['壳层', `${nameOf(LAYOUTS, frozen.layout)}（${frozen.layout}）`],
    ['配色', `${nameOf(PALETTES, frozen.palette)}（${frozen.palette}）`],
    ['字体', `${nameOf(FONTS, frozen.font)}（${frozen.font}）`],
    ['形态', `${nameOf(SKINS, frozen.skin)}（${frozen.skin}）`],
    ['明暗', `${nameOf(MODES, frozen.mode)}（${frozen.mode}）`],
    ['密度', `${nameOf(DENSITIES, frozen.density)}（${frozen.density}）`],
    ['圆角', `${nameOf(RADIUSES, frozen.radius)}（${frozen.radius}）`],
    ['动效', `${nameOf(MOTIONS, frozen.motion)}（${frozen.motion}）`],
    ['侧栏', `${frozen.sidebarWidth}px · ${nameOf(SIDEBAR_THEMES, frozen.sidebarTheme)}`],
    ['顶栏', `${frozen.headerHeight}px`],
    ['内容区', `${nameOf(CONTENT_WIDTHS, frozen.contentWidth)} · 留白 ${frozen.contentPad}px`],
    ['页签', `${nameOf(TAGS_STYLES, frozen.tagsStyle)}`],
    [
      '显示项',
      `LOGO ${frozen.showLogo ? '开' : '关'} · 面包屑 ${frozen.showBreadcrumb ? '开' : '关'} · 页签 ${frozen.tagsView ? '开' : '关'} · 页脚 ${frozen.showFooter ? '开' : '关'}`
    ]
  ]

  return `# ${nameOf(LAYOUTS, frozen.layout)} · 管理后台

由「可复用通用管理后台脚手架」按当前调节结果导出，**壳层与主题已经固化，界面不提供调节入口**。
生成时间：${meta.generatedAt}

## 启动

\`\`\`bash
npm install
npm run dev
\`\`\`

默认端口 5173，演示账号 \`demo\` / \`123456\`（内置 Mock，无需后端）。

## 已固化的配置

| 项目 | 值 |
| --- | --- |
${rows.map(([k, v]) => `| ${k} | ${v} |`).join('\n')}

工作台模块（${enabled.length} 个）：

${moduleNames || '- 无'}

## 后续修改

界面不可调，改代码：

- 壳层 / 配色 / 字体 / 密度 / 模块显隐：改 \`src/config/baked.js\`，重启后生效；
- 壳层结构与顶栏侧栏：改 \`src/layout/index.vue\` 及 \`src/layout/components/\`；
- 主题令牌与全局样式：改 \`src/styles/theme.scss\`、\`src/styles/index.scss\`；
- 业务页面：\`src/views/\`。

## 没有包含什么

- 框架调节悬浮球 / 调节面板 / 完整调节页；
- 「主题推荐」工作台模块；
- 框架示例页与使用文档页（本 README 即交付说明）。

## 目录

\`\`\`text
src/
├── api/           请求封装与演示接口
├── components/    通用组件与工作台模块
├── config/        baked.js（固化配置）、权限码、演示数据
├── layout/        壳层、顶栏、侧栏、页签
├── router/        路由与登录守卫
├── store/         Pinia
├── styles/        全局样式与主题令牌
└── views/         业务页面
mock/              内置演示后端
\`\`\`
`
}

function buildPackageJson(source, frozen, meta) {
  const pkg = JSON.parse(source)
  pkg.name = `admin-${frozen.layout}`
  pkg.version = '1.0.0'
  pkg.description = `由前端框架导出的成品工程：${nameOf(LAYOUTS, frozen.layout)} / ${nameOf(
    PALETTES,
    frozen.palette
  )}，配置已固化`
  pkg.scripts = {
    dev: 'vite',
    build: 'vite build',
    preview: 'vite preview',
    lint: 'eslint . --ext .js,.vue',
    'lint:fix': 'eslint . --ext .js,.vue --fix',
    format: 'prettier --write "src/**/*.{js,vue,scss}"'
  }
  delete pkg.dependencies.jszip
  delete pkg.devDependencies.husky
  delete pkg.devDependencies['lint-staged']
  delete pkg.devDependencies.vitest
  return JSON.stringify(pkg, null, 2) + '\n'
}

function buildViteConfig(source) {
  return source.replace(
    /\n {4}test: \{\n {6}environment: 'node',\n {6}include: \['tests\/\*\*\/\*\.test\.js'\]\n {4}\}/,
    ''
  )
}

function prepareEnv(source) {
  return source
    .replace("VITE_APP_TITLE = '前端框架'", "VITE_APP_TITLE = '管理后台'")
    .replace('VITE_APP_PORT = 1024', 'VITE_APP_PORT = 5173')
}

/**
 * @param {object} input
 * @param {Record<string,string>} input.files 源码文本，key 形如 src/main.js
 * @param {Record<string,string>} input.rootFiles 根目录文本（index.html / vite.config.js / package.json / .env* 等）
 * @param {Record<string,string|Uint8Array>} [input.binaries] 二进制或额外的 public 资源
 * @param {object} input.config 当前配置
 * @param {Date} [input.generatedAt]
 */
export function buildEjectedProject({ files, rootFiles, binaries = {}, config, generatedAt = new Date() }) {
  const frozen = normalizeConfig({
    ...config,
    schemeId: null,
    recent: [],
    modules: (config.modules || []).map((m) => ({
      ...m,
      enabled: m.id === 'themeTip' ? false : !!m.enabled
    }))
  })

  const meta = { generatedAt: humanTime(generatedAt) }
  const enabled = frozen.modules.filter((m) => m.enabled && m.id !== 'themeTip')
  const keepWidgets = new Set(enabled.map((m) => WIDGET_FILES[m.id]))

  const out = {}

  Object.entries(files).forEach(([path, content]) => {
    if (DROP_PREFIXES.some((prefix) => path.startsWith(prefix))) return
    if (path.startsWith('src/components/DashboardWidgets/')) {
      const file = path.split('/').pop()
      if (!keepWidgets.has(file)) return
    }
    out[path] = content
  })

  // 会被整体替换或新增的源文件
  out['src/config/baked.js'] = buildBaked(frozen, meta)
  out['src/views/dashboard/index.vue'] = buildDashboard(frozen)
  out['src/App.vue'] = `<template>
  <el-config-provider :locale="zhCn">
    <router-view />
  </el-config-provider>
</template>

<script setup>
import zhCn from 'element-plus/es/locale/lang/zh-cn'
</script>
`

  // settings：配置直接来自 baked.js，不再读 localStorage
  let settings = out['src/store/modules/settings.js']
  if (settings) {
    settings = settings.replace(
      "import { generatePrimaryVars, normalizeHex, PRIMARY_VAR_NAMES } from '@/utils/color'",
      "import { BAKED_CONFIG } from '@/config/baked'\nimport { generatePrimaryVars, normalizeHex, PRIMARY_VAR_NAMES } from '@/utils/color'"
    )
    settings = settings.replace('config: loadConfig(),', 'config: normalizeConfig(BAKED_CONFIG),')
    out['src/store/modules/settings.js'] = settings
  }

  // layout：沉浸模式的退出不再改配置，改成回工作台（导航，不是调节）
  let layout = out['src/layout/index.vue']
  if (layout) {
    layout = layout
      .replace("import { useRoute } from 'vue-router'", "import { useRoute, useRouter } from 'vue-router'")
      .replace('const route = useRoute()', 'const route = useRoute()\nconst router = useRouter()')
      .replace('@click="settings.setLayout(\'top\')"', '@click="router.push(\'/dashboard\')"')
      .replace('<el-icon><Close /></el-icon> 退出沉浸', '<el-icon><House /></el-icon> 返回工作台')
      .replace("import { Close } from '@element-plus/icons-vue'", "import { House } from '@element-plus/icons-vue'")
    out['src/layout/index.vue'] = layout
  }

  // 顶栏：去掉齿轮（悬浮调节）与搜索里的「框架调节」联想
  let navbar = out['src/layout/components/Navbar.vue']
  if (navbar) {
    navbar = navbar
      .replace(
        `        <el-tooltip :content="fw.visible ? '收起框架调节' : '打开框架调节（悬浮窗）'" placement="bottom">
          <button class="nav-btn" type="button" aria-label="框架调节" @click="toggleTune">
            <el-icon><Setting /></el-icon>
          </button>
        </el-tooltip>

`,
        ''
      )
      .replace("  { name: '框架调节', keys: ['框架', '调节', '主题', '布局'], action: 'tune' }\n", '')
      .replace(
        `    if (hit.action === 'tune') {
      fw.open()
      ElMessage.success('已打开框架调节悬浮窗')
    } else {
      router.push(hit.path)
      ElMessage.success(\`已打开「\${hit.name}」（占位搜索）\`)
    }`,
        `    router.push(hit.path)
    ElMessage.success(\`已打开「\${hit.name}」（占位搜索）\`)`
      )
      .replace('/** 顶栏齿轮：一键展开/收起悬浮调节窗，不跳页 */\nfunction toggleTune() {\n  fw.toggle()\n}\n\n', '')
      .replace(
        'import { Bell, HomeFilled, Lock, QuestionFilled, Search, Setting }',
        'import { Bell, HomeFilled, Lock, QuestionFilled, Search }'
      )
      .replace('useSettingsStore, usePermissionStore, useFloatWindowStore', 'useSettingsStore, usePermissionStore')
      .replace('const fw = useFloatWindowStore()\n', '')
      .replace(
        '    <!-- 右：动作区（齿轮/搜索/帮助/通知）+ 返回工作台 + 用户。\n         齿轮打开全局悬浮调节窗，浮在页面之上，调节时当前页面保持可见。 -->',
        '    <!-- 右：动作区（搜索/帮助/通知）+ 返回工作台 + 用户 -->'
      )
      .replace(
        '      <!-- 动作区：搜索 / 框架调节 / 帮助 / 通知，宿主项目可整块替换 -->',
        '      <!-- 动作区：搜索 / 帮助 / 通知，宿主项目可整块替换 -->'
      )
    out['src/layout/components/Navbar.vue'] = navbar
  }

  // 欢迎头图：去掉「点齿轮调节」的提示，改成成品语气
  let welcome = out['src/components/DashboardWidgets/WelcomeWidget.vue']
  if (welcome) {
    welcome = welcome
      .replace('点击右上角齿轮可随时调节平台外观。', '工作台内容已按当前配置固化。')
      .replace(": '自定义方案'", ": '固化配置'")
    out['src/components/DashboardWidgets/WelcomeWidget.vue'] = welcome
  }

  // mock 菜单：删掉框架示例、使用文档、框架调节三组
  let mock = out['mock/index.js']
  if (mock) {
    mock = removeRouteObject(mock, 'FrameworkTune')
    mock = removeRouteObject(mock, 'Demo')
    mock = removeRouteObject(mock, 'Docs')
    out['mock/index.js'] = mock
  }

  // 根文件
  const pkg = buildPackageJson(rootFiles['package.json'], frozen, meta)
  out['package.json'] = pkg
  out['vite.config.js'] = buildViteConfig(rootFiles['vite.config.js'])
  out['.env.development'] = prepareEnv(rootFiles['.env.development'])
  out['.env.production'] = prepareEnv(rootFiles['.env.production'])
  out['index.html'] = rootFiles['index.html'].replace(
    '<title>示例平台 · 通用管理后台</title>',
    `<title>管理后台 · ${nameOf(LAYOUTS, frozen.layout)}</title>`
  )
  out['.editorconfig'] = rootFiles['.editorconfig']
  out['.prettierrc.json'] = rootFiles['.prettierrc.json']
  out['.gitignore'] = rootFiles['.gitignore']
  out['eslint.config.js'] = rootFiles['eslint.config.js']
  out['README.md'] = buildReadme(frozen, meta)
  out['public/logo.svg'] = FALLBACK_LOGO

  Object.entries(binaries).forEach(([path, content]) => {
    out[path] = content
  })
  if (!out['public/logo.svg'] || out['public/logo.svg'] === FALLBACK_LOGO) {
    // 优先用调用方抓到的真实 logo
    if (binaries['public/logo.svg']) out['public/logo.svg'] = binaries['public/logo.svg']
  }

  const fileCount = Object.keys(out).length
  const fileList = Object.keys(out).sort()

  return {
    frozen,
    projectName: `admin-${frozen.layout}-${stampOf(generatedAt)}`,
    files: out,
    fileCount,
    fileList,
    summary: {
      layout: frozen.layout,
      layoutName: nameOf(LAYOUTS, frozen.layout),
      palette: frozen.palette,
      paletteName: nameOf(PALETTES, frozen.palette),
      moduleCount: enabled.length,
      generatedAt: meta.generatedAt
    }
  }
}
