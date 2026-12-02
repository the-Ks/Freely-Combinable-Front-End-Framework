/**
 * 框架配置注册表
 *
 * 这里只放「可选值 + 默认值 + 迁移规则」，不依赖 Vue / Pinia / 组件，
 * 因此主题层、状态层、配置面板都可以安全地引用它，不会产生循环依赖。
 *
 * 设计原则：
 * - 配色 / 字体 / 形态是老的三条观感轴，继续保留；
 * - 布局 / 明暗 / 密度 / 圆角 / 动效是新增的独立轴，互不覆盖；
 * - 模块是工作台的可插拔单元，顺序与显隐都持久化；
 * - SCHEMES 是「整套方案」，一次把多条轴设置为搭配好的一组值。
 */

export const CONFIG_VERSION = 2
export const STORAGE_KEY = 'framework-config-v2'
export const LEGACY_KEYS = {
  palette: 'frame-palette',
  font: 'frame-font',
  skin: 'frame-skin',
  style: 'retire-style'
}

/* ================= 观感三轴（从原 theme/index.js 迁移，保持 id 不变） ================= */

export const PALETTES = [
  {
    id: 'classic',
    name: '原版红',
    desc: '改造前的原始色值，逐值未改',
    swatch: ['#9d2235', '#3b82f6', '#10b981', '#f59e0b']
  },
  {
    id: 'tech',
    name: '深空蓝',
    desc: '冷调蓝青，深空头图',
    swatch: ['#0f6fe0', '#0a8aa8', '#3d5ce0', '#0d8f7a']
  },
  {
    id: 'nature',
    name: '山野绿',
    desc: '草木多色，暖白纸面',
    swatch: ['#4f7a52', '#8fae8b', '#c9a184', '#a9b87c']
  },
  {
    id: 'ink',
    name: '宣纸墨',
    desc: '淡彩水墨，米黄宣纸',
    swatch: ['#3d4a52', '#9fb0b8', '#c9a184', '#d9c37e']
  },
  {
    id: 'mist',
    name: '雾霭灰',
    desc: '莫兰迪多色，低饱和',
    swatch: ['#7e9cb5', '#a8889a', '#8fa693', '#b09a7d']
  },
  {
    id: 'ocean',
    name: '学院蓝',
    desc: '门户底色，规整克制',
    swatch: ['#1652d8', '#2e9fc4', '#3f5fd0', '#5b8ce8']
  },
  {
    id: 'dawn',
    name: '破晓墨',
    desc: '破晓金黑 #4A3A26，暖黑沉金',
    swatch: ['#4a3a26', '#4c4e52', '#6f5744', '#b9b3a8']
  },
  {
    id: 'gold',
    name: '晨曦金',
    desc: '可可茶金 #B09572，暖金纸面',
    swatch: ['#b09572', '#d9b98a', '#d3b98f', '#a8865c']
  },
  {
    id: 'brown',
    name: '马鞍棕',
    desc: '马鞍棕 #8A6340，皮革暖棕',
    swatch: ['#8a6340', '#c08a45', '#a8865c', '#ead8bd']
  },
  {
    id: 'red',
    name: '寰宇红',
    desc: '寰宇红 #8C2B2B，低明度砖红',
    swatch: ['#8c2b2b', '#a83b45', '#9c2f33', '#8e2f2a']
  },
  {
    id: 'orange',
    name: '丹霞橙',
    desc: '丹霞橙 #B8562F，赤茶暖橘',
    swatch: ['#b8562f', '#c06b32', '#e07a2e', '#c98f76']
  },
  {
    id: 'pink',
    name: '樱玫粉',
    desc: '樱玫红 #D4757F，低饱和粉',
    swatch: ['#d4757f', '#efc6cd', '#e5b7c4', '#e78a9a']
  },
  {
    id: 'purple',
    name: '罗兰紫',
    desc: '罗兰紫 #7D6B93，淡藕紫',
    swatch: ['#7d6b93', '#b3a1c4', '#a08ec0', '#7c6b96']
  },
  {
    id: 'blue',
    name: '深海蓝',
    desc: '深海蓝 #2B4A68，藏青雾蓝',
    swatch: ['#2b4a68', '#4a7fa8', '#6f8fb0', '#a8c6d8']
  },
  {
    id: 'teal',
    name: '雅川青',
    desc: '雅川青 #4E7D78，华为标志青绿',
    swatch: ['#4e7d78', '#6fa79e', '#4c8b86', '#8fb8be']
  },
  {
    id: 'green',
    name: '翡冷翠',
    desc: '翡冷翠 #2F6B5B，墨绿山林',
    swatch: ['#2f6b5b', '#5c8f6b', '#7fa86b', '#a8d0b8']
  }
]

/** 深底配色：登录页蒙版是暗的，logo 要用白色版 */
export const DARK_PALETTES = ['classic', 'tech']

export const FONTS = [
  { id: 'rounded', name: '圆体', desc: '亲和，易读', cssVar: '--retire-family-rounded' },
  { id: 'grotesk', name: '黑体', desc: '利落，中性', cssVar: '--retire-family-grotesk' },
  { id: 'serif', name: '宋体', desc: '书卷，克制', cssVar: '--retire-family-serif' },
  { id: 'kai', name: '楷体', desc: '手写笔意', cssVar: '--retire-family-kai' }
]

export const SKINS = [
  { id: 'plain', name: '素净', desc: '柔角 12px · 无纹样 · 轻投影' },
  { id: 'tech', name: '科技', desc: '硬边 6px · 网格底纹 · 发光边' },
  { id: 'organic', name: '有机', desc: '大圆角 · 圆形图标 · 柔光晕' },
  { id: 'literati', name: '古籍', desc: '直角 · 宣纸纹 · 界格细线' }
]

/** 老的三轴预设：继续给旧 API 用，不掺入布局等新轴 */
export const PRESETS = [
  { id: 'classic', name: '原版红', desc: '原版色值，一点没动', palette: 'classic', font: 'rounded', skin: 'plain' },
  {
    id: 'tech',
    name: '科技未来',
    desc: '深空网格 · 等宽数字 · 硬边磁贴',
    palette: 'tech',
    font: 'grotesk',
    skin: 'tech'
  },
  {
    id: 'nature',
    name: '自然山野',
    desc: '草木多色 · 圆形图标 · 柔角',
    palette: 'nature',
    font: 'rounded',
    skin: 'organic'
  },
  { id: 'ink', name: '古风', desc: '宣纸宋体 · 界格细线', palette: 'ink', font: 'serif', skin: 'literati' },
  { id: 'mist', name: '雾霭', desc: '莫兰迪多色 · 素净柔角', palette: 'mist', font: 'rounded', skin: 'plain' },
  { id: 'ocean', name: '学院蓝', desc: '门户底色 · 规整克制', palette: 'ocean', font: 'rounded', skin: 'plain' },
  { id: 'dawn', name: '破晓墨', desc: '暖黑沉金 · 黑体科技', palette: 'dawn', font: 'grotesk', skin: 'tech' },
  { id: 'gold', name: '晨曦金', desc: '暖金纸面 · 宋体古籍', palette: 'gold', font: 'serif', skin: 'literati' },
  { id: 'brown', name: '马鞍棕', desc: '皮革暖棕 · 宋体素净', palette: 'brown', font: 'serif', skin: 'plain' },
  { id: 'red', name: '寰宇红', desc: '低明度砖红 · 圆体素净', palette: 'red', font: 'rounded', skin: 'plain' },
  { id: 'orange', name: '丹霞橙', desc: '赤茶暖橘 · 圆体有机', palette: 'orange', font: 'rounded', skin: 'organic' },
  { id: 'pink', name: '樱玫粉', desc: '低饱和粉 · 圆体有机', palette: 'pink', font: 'rounded', skin: 'organic' },
  { id: 'purple', name: '罗兰紫', desc: '淡藕紫 · 圆体素净', palette: 'purple', font: 'rounded', skin: 'plain' },
  { id: 'blue', name: '深海蓝', desc: '藏青雾蓝 · 黑体科技', palette: 'blue', font: 'grotesk', skin: 'tech' },
  { id: 'teal', name: '雅川青', desc: '华为标志青绿 · 圆体素净', palette: 'teal', font: 'rounded', skin: 'plain' },
  { id: 'green', name: '翡冷翠', desc: '墨绿山林 · 圆体有机', palette: 'green', font: 'rounded', skin: 'organic' }
]

/* ================= 新增轴 ================= */

export const LAYOUTS = [
  { id: 'top', name: '顶部导航', desc: 'LOGO 与菜单都在顶栏，页面宽度最大化' },
  { id: 'sidebar', name: '经典侧栏', desc: '左侧树状菜单，顶栏只留面包屑与用户' },
  { id: 'rail', name: '图标导轨', desc: '左侧 64px 图标轨，悬停显示名称' },
  { id: 'hybrid', name: '顶栏 + 侧栏', desc: '顶栏放品牌，侧栏放菜单，适合大型系统' },
  { id: 'mix', name: '一级顶栏 + 二级侧栏', desc: '顶栏选一级模块，侧栏只放该模块的子菜单' },
  { id: 'float', name: '悬浮壳层', desc: '顶栏悬浮成卡片，内容四周留白，轻量感强' },
  { id: 'boxed', name: '居中容器', desc: '顶栏通栏，内容居中收窄，适合宽屏阅读' },
  { id: 'focus', name: '沉浸内容', desc: '收起全部框架，只留内容区，适合专注操作与演示' }
]

/** 带侧栏的壳层：侧栏宽度、折叠等设置只对它们生效 */
export const SIDEBAR_LAYOUTS = ['sidebar', 'hybrid', 'mix']

/** 侧栏配色：深色底 / 浅色底 */
export const SIDEBAR_THEMES = [
  { id: 'dark', name: '深色', desc: '经典深底侧栏，菜单对比强' },
  { id: 'light', name: '浅色', desc: '与顶栏同色系，整体更轻盈' }
]

/** 页签风格 */
export const TAGS_STYLES = [
  { id: 'card', name: '卡片', desc: '描边卡片，选中填色' },
  { id: 'pill', name: '胶囊', desc: '圆角胶囊，选中实心' },
  { id: 'line', name: '下划线', desc: '无边框，选中加下划线' }
]

/** 内容区宽度档位（fluid 表示跟随窗口铺满） */
export const CONTENT_WIDTHS = [
  { id: 'fluid', name: '流式', desc: '跟随窗口铺满，信息密度最高' },
  { id: 'wide', name: '宽屏', desc: '最宽 1600px，超宽屏两侧留白' },
  { id: 'boxed', name: '居中', desc: '最宽 1280px，大屏阅读舒适' },
  { id: 'narrow', name: '窄栏', desc: '最宽 1080px，专注阅读' }
]

export const MODES = [
  { id: 'light', name: '浅色', desc: '统一浅底，继承原有 16 套配色' },
  { id: 'dark', name: '深色', desc: '深底覆盖层，主色依旧跟随当前配色' },
  { id: 'auto', name: '跟随系统', desc: '按操作系统 prefers-color-scheme 切换' }
]

export const DENSITIES = [
  { id: 'compact', name: '紧凑', desc: '信息密度高，一屏看到更多行' },
  { id: 'cozy', name: '舒适', desc: '默认值，兼顾可读性与密度' },
  { id: 'relaxed', name: '宽松', desc: '大间距大字号，适合投屏与适老化' }
]

export const MOTIONS = [
  { id: 'off', name: '关闭', desc: '去掉所有过渡与浮现动画' },
  { id: 'calm', name: '平缓', desc: '动画时长减半，减少视觉干扰' },
  { id: 'normal', name: '标准', desc: '框架默认节奏' },
  { id: 'lively', name: '轻快', desc: '过渡更短更利落' }
]

export const RADIUSES = [
  { id: 'none', name: '直角', desc: '覆盖形态圆角，全部变直角' },
  { id: 'soft', name: '跟随形态', desc: '使用当前形态定义的圆角' },
  { id: 'round', name: '更圆润', desc: '在形态基础上放大 1.6 倍圆角' }
]

export const WIDGET_SPANS = [
  { value: 4, label: '1/3 行' },
  { value: 6, label: '半行' },
  { value: 8, label: '2/3 行' },
  { value: 12, label: '整行' }
]

/* ================= 工作台可选模块 ================= */

export const MODULE_REGISTRY = [
  {
    id: 'welcome',
    name: '欢迎头图',
    desc: '按当前配色渲染的品牌欢迎条',
    icon: 'House',
    defaultEnabled: true,
    defaultSpan: 12
  },
  {
    id: 'quick',
    name: '快捷入口',
    desc: '从动态菜单取前 6 个入口，点击直达',
    icon: 'Grid',
    defaultEnabled: true,
    defaultSpan: 12
  },
  {
    id: 'stats',
    name: '统计概览',
    desc: '4 张主题色卡片，展示关键指标',
    icon: 'DataLine',
    defaultEnabled: true,
    defaultSpan: 12
  },
  {
    id: 'chart',
    name: '趋势图表',
    desc: 'ECharts 折线图，自动跟随主题色板',
    icon: 'TrendCharts',
    defaultEnabled: true,
    defaultSpan: 8
  },
  {
    id: 'notice',
    name: '通知待办',
    desc: '演示通知流，可替换成业务接口',
    icon: 'Bell',
    defaultEnabled: true,
    defaultSpan: 4
  },
  {
    id: 'todo',
    name: '待办清单',
    desc: '勾选式任务清单，顶部显示完成进度',
    icon: 'Checked',
    defaultEnabled: true,
    defaultSpan: 4
  },
  {
    id: 'schedule',
    name: '今日日程',
    desc: '时间轴展示当天的会议与提醒',
    icon: 'Calendar',
    defaultEnabled: true,
    defaultSpan: 4
  },
  {
    id: 'project',
    name: '项目进度',
    desc: '在建项目的完成度与负责人',
    icon: 'PieChart',
    defaultEnabled: true,
    defaultSpan: 4
  },
  {
    id: 'recent',
    name: '最近访问',
    desc: '自动记录访问过的菜单页面',
    icon: 'Clock',
    defaultEnabled: true,
    defaultSpan: 6
  },
  {
    id: 'docs',
    name: '常用文档',
    desc: '制度与模板的快捷入口',
    icon: 'Document',
    defaultEnabled: true,
    defaultSpan: 6
  },
  {
    id: 'system',
    name: '系统信息',
    desc: '版本、运行环境、当前配置摘要',
    icon: 'Monitor',
    defaultEnabled: true,
    defaultSpan: 6
  },
  {
    id: 'themeTip',
    name: '主题推荐',
    desc: '一键套用搭配好的整套方案',
    icon: 'MagicStick',
    defaultEnabled: true,
    defaultSpan: 12
  }
]

/* ================= 整套方案 ================= */

function modulesOf(enabledIds) {
  return MODULE_REGISTRY.map((m) => ({
    id: m.id,
    enabled: enabledIds.includes(m.id),
    span: m.defaultSpan
  }))
}

const ALL_MODULES = modulesOf(MODULE_REGISTRY.map((m) => m.id))

export const SCHEMES = [
  {
    id: 'admin',
    name: '标准后台',
    desc: '顶部导航 + 雾霭灰 + 舒适密度，业务系统默认选择',
    icon: 'House',
    config: {
      layout: 'top',
      palette: 'mist',
      font: 'rounded',
      skin: 'plain',
      mode: 'light',
      density: 'cozy',
      radius: 'soft',
      motion: 'normal',
      fontScale: 1,
      radiusScale: 1,
      primaryOverride: '',
      showBreadcrumb: true,
      showHomeButton: true,
      sidebarCollapsed: false,
      modules: ALL_MODULES
    }
  },
  {
    id: 'dashboard',
    name: '数据看板',
    desc: '深色 + 深空蓝 + 全局图表，适合大屏与监控',
    icon: 'DataLine',
    config: {
      layout: 'rail',
      palette: 'tech',
      font: 'grotesk',
      skin: 'tech',
      mode: 'dark',
      density: 'compact',
      radius: 'soft',
      motion: 'calm',
      fontScale: 1,
      radiusScale: 1,
      primaryOverride: '',
      showBreadcrumb: true,
      showHomeButton: true,
      sidebarCollapsed: false,
      modules: modulesOf(['welcome', 'stats', 'chart', 'system', 'recent'])
    }
  },
  {
    id: 'portal',
    name: '文档门户',
    desc: '侧栏 + 宣纸墨 + 宋体古籍，适合内容与说明站',
    icon: 'Reading',
    config: {
      layout: 'sidebar',
      palette: 'ink',
      font: 'serif',
      skin: 'literati',
      mode: 'light',
      density: 'relaxed',
      radius: 'soft',
      motion: 'calm',
      fontScale: 1,
      radiusScale: 1,
      primaryOverride: '',
      showBreadcrumb: true,
      showHomeButton: true,
      sidebarCollapsed: false,
      modules: modulesOf(['welcome', 'quick', 'notice', 'themeTip'])
    }
  },
  {
    id: 'light',
    name: '轻量办公',
    desc: '图标导轨 + 紧凑密度 + 学院蓝，专注效率',
    icon: 'Clock',
    config: {
      layout: 'rail',
      palette: 'ocean',
      font: 'rounded',
      skin: 'plain',
      mode: 'light',
      density: 'compact',
      radius: 'soft',
      motion: 'normal',
      fontScale: 1,
      radiusScale: 1,
      primaryOverride: '',
      showBreadcrumb: false,
      showHomeButton: true,
      sidebarCollapsed: false,
      modules: modulesOf(['welcome', 'quick', 'stats', 'recent', 'system'])
    }
  },
  {
    id: 'soft',
    name: '柔和工作',
    desc: '有机形态 + 山野绿 + 宽松密度，亲和力强',
    icon: 'MagicStick',
    config: {
      layout: 'hybrid',
      palette: 'nature',
      font: 'rounded',
      skin: 'organic',
      mode: 'light',
      density: 'relaxed',
      radius: 'round',
      motion: 'lively',
      fontScale: 1,
      radiusScale: 1,
      primaryOverride: '',
      showBreadcrumb: true,
      showHomeButton: true,
      sidebarCollapsed: false,
      modules: ALL_MODULES
    }
  },
  {
    id: 'contrast',
    name: '高对比',
    desc: '学院蓝 + 大字号 + 无动效，投屏与适老化友好',
    icon: 'View',
    config: {
      layout: 'top',
      palette: 'ocean',
      font: 'grotesk',
      skin: 'plain',
      mode: 'light',
      density: 'relaxed',
      radius: 'soft',
      motion: 'off',
      fontScale: 1.08,
      radiusScale: 1,
      primaryOverride: '',
      showBreadcrumb: true,
      showHomeButton: true,
      sidebarCollapsed: false,
      modules: modulesOf(['welcome', 'quick', 'stats', 'system', 'themeTip'])
    }
  }
]

/* ================= 默认值与归一化 ================= */

export function defaultConfig() {
  const scheme = SCHEMES[0]
  return {
    version: CONFIG_VERSION,
    schemeId: scheme.id,
    palette: 'mist',
    font: 'rounded',
    skin: 'plain',
    layout: 'top',
    mode: 'light',
    density: 'cozy',
    radius: 'soft',
    motion: 'normal',
    fontScale: 1,
    radiusScale: 1,
    primaryOverride: '',
    showBreadcrumb: true,
    showHomeButton: true,
    sidebarCollapsed: false,
    sidebarWidth: 220,
    sidebarTheme: 'dark',
    headerHeight: 64,
    menuAccordion: false,
    showMenuIcon: true,
    contentWidth: 'fluid',
    contentPad: 0,
    tagsStyle: 'card',
    showFooter: false,
    showLogo: true,
    tagsView: true,
    modules: ALL_MODULES.map((m) => ({ ...m })),
    recent: []
  }
}

const idOf = (list, value, fallback) => (list.some((x) => x.id === value) ? value : fallback)

function clamp(value, min, max, fallback) {
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

function normalizeHex(value) {
  if (typeof value !== 'string') return ''
  const hex = value.trim().replace(/^#/, '')
  return /^[0-9a-fA-F]{6}$/.test(hex) ? '#' + hex.toLowerCase() : ''
}

function normalizeModules(raw) {
  const source = Array.isArray(raw) ? raw : []
  const ordered = MODULE_REGISTRY.slice().sort((a, b) => {
    const ia = source.findIndex((x) => x && x.id === a.id)
    const ib = source.findIndex((x) => x && x.id === b.id)
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib)
  })
  return ordered.map((m) => {
    const found = source.find((x) => x && x.id === m.id) || {}
    return {
      id: m.id,
      enabled: typeof found.enabled === 'boolean' ? found.enabled : m.defaultEnabled,
      span: WIDGET_SPANS.some((s) => s.value === found.span) ? found.span : m.defaultSpan
    }
  })
}

/** 任何来源（localStorage / 导入文件 / 旧版本）的配置都走这里，保证字段合法 */
export function normalizeConfig(raw) {
  const d = defaultConfig()
  if (!raw || typeof raw !== 'object') return d
  const rawScheme = raw.schemeId && SCHEMES.some((s) => s.id === raw.schemeId) ? raw.schemeId : null
  return {
    version: CONFIG_VERSION,
    schemeId: rawScheme,
    palette: idOf(PALETTES, raw.palette, d.palette),
    font: idOf(FONTS, raw.font, d.font),
    skin: idOf(SKINS, raw.skin, d.skin),
    layout: idOf(LAYOUTS, raw.layout, d.layout),
    mode: idOf(MODES, raw.mode, d.mode),
    density: idOf(DENSITIES, raw.density, d.density),
    radius: idOf(RADIUSES, raw.radius, d.radius),
    motion: idOf(MOTIONS, raw.motion, d.motion),
    fontScale: clamp(raw.fontScale, 0.85, 1.4, d.fontScale),
    radiusScale: clamp(raw.radiusScale, 0.6, 1.8, d.radiusScale),
    primaryOverride: normalizeHex(raw.primaryOverride),
    showBreadcrumb: typeof raw.showBreadcrumb === 'boolean' ? raw.showBreadcrumb : d.showBreadcrumb,
    showHomeButton: typeof raw.showHomeButton === 'boolean' ? raw.showHomeButton : d.showHomeButton,
    sidebarCollapsed: typeof raw.sidebarCollapsed === 'boolean' ? raw.sidebarCollapsed : d.sidebarCollapsed,
    sidebarWidth: clamp(raw.sidebarWidth, 180, 280, d.sidebarWidth),
    sidebarTheme: idOf(SIDEBAR_THEMES, raw.sidebarTheme, d.sidebarTheme),
    headerHeight: clamp(raw.headerHeight, 48, 76, d.headerHeight),
    menuAccordion: typeof raw.menuAccordion === 'boolean' ? raw.menuAccordion : d.menuAccordion,
    showMenuIcon: typeof raw.showMenuIcon === 'boolean' ? raw.showMenuIcon : d.showMenuIcon,
    contentWidth: idOf(CONTENT_WIDTHS, raw.contentWidth, d.contentWidth),
    contentPad: clamp(raw.contentPad, 0, 32, d.contentPad),
    tagsStyle: idOf(TAGS_STYLES, raw.tagsStyle, d.tagsStyle),
    showFooter: typeof raw.showFooter === 'boolean' ? raw.showFooter : d.showFooter,
    showLogo: typeof raw.showLogo === 'boolean' ? raw.showLogo : d.showLogo,
    tagsView: typeof raw.tagsView === 'boolean' ? raw.tagsView : d.tagsView,
    modules: normalizeModules(raw.modules),
    recent: Array.isArray(raw.recent)
      ? raw.recent.filter((x) => x && typeof x.path === 'string' && typeof x.title === 'string').slice(0, 8)
      : []
  }
}
