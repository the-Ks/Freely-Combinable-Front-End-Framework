import { computed, ref } from 'vue'

/**
 * 视觉系统的三条正交轴，任意组合：
 *   配色 palette —— 主色 / 8 个色块 / 图表色 / 头图与登录页的明暗
 *   字体 font    —— 正文 / 标题 / 数字三档字族（字距跟着走）
 *   形态 skin    —— 圆角、投影质感、背景纹样、面板装饰线
 *
 * 布局不再做切换项，工作台统一用「应用优先」一套固定排布。
 * 「整套风格」= 一条预设：把三条轴同时设成搭配好的一组值。
 * 预设之后每一项仍可单独改，改完顶部会显示「素净 · 雾霭灰 · 圆体」这样的当前组合。
 *
 * 具体色值、字体栈、圆角只写在 src/styles/theme.scss 里，
 * 这里只维护 id / 中文名 / 预览色条，避免同一份色值两处维护。
 */

/* ================= 配色 ================= */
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

  /* ---------- 以下 10 套取自华为色卡（按色系各取代表色） ---------- */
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

/* ================= 字体 ================= */
/* cssVar 指向 theme.scss 里的字族变量，预览卡直接用它渲染，避免再抄一遍字体栈 */
export const FONTS = [
  { id: 'rounded', name: '圆体', desc: '亲和，易读', cssVar: '--retire-family-rounded' },
  { id: 'grotesk', name: '黑体', desc: '利落，中性', cssVar: '--retire-family-grotesk' },
  { id: 'serif', name: '宋体', desc: '书卷，克制', cssVar: '--retire-family-serif' },
  { id: 'kai', name: '楷体', desc: '手写笔意', cssVar: '--retire-family-kai' }
]

/* ================= 形态 ================= */
export const SKINS = [
  { id: 'plain', name: '素净', desc: '柔角 12px · 无纹样 · 轻投影' },
  { id: 'tech', name: '科技', desc: '硬边 6px · 网格底纹 · 发光边' },
  { id: 'organic', name: '有机', desc: '大圆角 · 圆形图标 · 柔光晕' },
  { id: 'literati', name: '古籍', desc: '直角 · 宣纸纹 · 界格细线' }
]

/* ================= 整套风格预设 ================= */
export const PRESETS = [
  {
    id: 'classic',
    name: '原版红',
    desc: '原版色值，一点没动',
    palette: 'classic',
    font: 'rounded',
    skin: 'plain'
  },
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
  {
    id: 'ink',
    name: '古风',
    desc: '宣纸宋体 · 界格细线',
    palette: 'ink',
    font: 'serif',
    skin: 'literati'
  },
  {
    id: 'mist',
    name: '雾霭',
    desc: '莫兰迪多色 · 素净柔角',
    palette: 'mist',
    font: 'rounded',
    skin: 'plain'
  },
  {
    id: 'ocean',
    name: '学院蓝',
    desc: '门户底色 · 规整克制',
    palette: 'ocean',
    font: 'rounded',
    skin: 'plain'
  },

  /* ---------- 华为色卡系列预设 ---------- */
  {
    id: 'dawn',
    name: '破晓墨',
    desc: '暖黑沉金 · 黑体科技',
    palette: 'dawn',
    font: 'grotesk',
    skin: 'tech'
  },
  {
    id: 'gold',
    name: '晨曦金',
    desc: '暖金纸面 · 宋体古籍',
    palette: 'gold',
    font: 'serif',
    skin: 'literati'
  },
  {
    id: 'brown',
    name: '马鞍棕',
    desc: '皮革暖棕 · 宋体素净',
    palette: 'brown',
    font: 'serif',
    skin: 'plain'
  },
  {
    id: 'red',
    name: '寰宇红',
    desc: '低明度砖红 · 圆体素净',
    palette: 'red',
    font: 'rounded',
    skin: 'plain'
  },
  {
    id: 'orange',
    name: '丹霞橙',
    desc: '赤茶暖橘 · 圆体有机',
    palette: 'orange',
    font: 'rounded',
    skin: 'organic'
  },
  {
    id: 'pink',
    name: '樱玫粉',
    desc: '低饱和粉 · 圆体有机',
    palette: 'pink',
    font: 'rounded',
    skin: 'organic'
  },
  {
    id: 'purple',
    name: '罗兰紫',
    desc: '淡藕紫 · 圆体素净',
    palette: 'purple',
    font: 'rounded',
    skin: 'plain'
  },
  {
    id: 'blue',
    name: '深海蓝',
    desc: '藏青雾蓝 · 黑体科技',
    palette: 'blue',
    font: 'grotesk',
    skin: 'tech'
  },
  {
    id: 'teal',
    name: '雅川青',
    desc: '华为标志青绿 · 圆体素净',
    palette: 'teal',
    font: 'rounded',
    skin: 'plain'
  },
  {
    id: 'green',
    name: '翡冷翠',
    desc: '墨绿山林 · 圆体有机',
    palette: 'green',
    font: 'rounded',
    skin: 'organic'
  }
]

const KEYS = {
  palette: 'frame-palette',
  font: 'frame-font',
  skin: 'frame-skin'
}
/* 旧版只有「风格」一个维度，读取一次做迁移，不丢用户已选的观感 */
const LEGACY_STYLE_KEY = 'retire-style'

const DEFAULTS = { palette: 'mist', font: 'rounded', skin: 'plain' }

const paletteId = ref(DEFAULTS.palette)
const fontId = ref(DEFAULTS.font)
const skinId = ref(DEFAULTS.skin)

/** 每次换配色 +1，供 ECharts 等 JS 取色的计算属性重新求值 */
export const themeVersion = ref(0)

function safeGet(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback
  } catch (e) {
    /* 隐私模式下 localStorage 不可用 */
    return fallback
  }
}
function safeSet(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch (e) {
    /* ignore */
  }
}
function pick(list, id, fallback) {
  return list.some((x) => x.id === id) ? id : fallback
}

/* ================= 三条轴的单独设置 ================= */

export function applyPalette(id, persist = true) {
  const next = pick(PALETTES, id, DEFAULTS.palette)
  paletteId.value = next
  document.documentElement.setAttribute('data-palette', next)
  if (persist) safeSet(KEYS.palette, next)
  themeVersion.value += 1
}

export function applyFont(id, persist = true) {
  const next = pick(FONTS, id, DEFAULTS.font)
  fontId.value = next
  document.documentElement.setAttribute('data-font', next)
  if (persist) safeSet(KEYS.font, next)
}

export function applySkin(id, persist = true) {
  const next = pick(SKINS, id, DEFAULTS.skin)
  skinId.value = next
  document.documentElement.setAttribute('data-skin', next)
  if (persist) safeSet(KEYS.skin, next)
}

export function setPalette(id) {
  applyPalette(id)
}
export function setFont(id) {
  applyFont(id)
}
export function setSkin(id) {
  applySkin(id)
}

/* ================= 预设：一次设三条轴 ================= */

/** 当前三条轴正好等于某条预设时返回它的 id，否则 null（自定义组合） */
const matchedPreset = computed(
  () =>
    PRESETS.find(
      (p) => p.palette === paletteId.value && p.font === fontId.value && p.skin === skinId.value
    ) || null
)

export function applyPreset(id) {
  const p = PRESETS.find((x) => x.id === id)
  if (!p) return
  applySkin(p.skin)
  applyPalette(p.palette)
  applyFont(p.font)
}

/** 首屏恢复：在 app.mount 之前调用，避免先渲染默认值再闪一下 */
export function initTheme() {
  const legacy = PRESETS.find((p) => p.id === safeGet(LEGACY_STYLE_KEY, ''))
  const preset = legacy || PRESETS.find((p) => p.id === DEFAULTS.palette) || PRESETS[0]

  const savedPalette = pick(PALETTES, safeGet(KEYS.palette, preset.palette), preset.palette)
  const savedFont = pick(FONTS, safeGet(KEYS.font, preset.font), preset.font)
  const savedSkin = pick(SKINS, safeGet(KEYS.skin, preset.skin), preset.skin)

  applyPalette(savedPalette, false)
  applyFont(savedFont, false)
  applySkin(savedSkin, false)
}

export function useTheme() {
  const nameOf = (list, id) => (list.find((x) => x.id === id) || {}).name || ''
  return {
    presets: PRESETS,
    presetId: computed(() => (matchedPreset.value ? matchedPreset.value.id : null)),
    applyPreset,

    palettes: PALETTES,
    paletteId,
    setPalette,
    palette: computed(() => PALETTES.find((p) => p.id === paletteId.value) || PALETTES[0]),

    fonts: FONTS,
    fontId,
    setFont,
    font: computed(() => FONTS.find((f) => f.id === fontId.value) || FONTS[0]),

    skins: SKINS,
    skinId,
    setSkin,
    skin: computed(() => SKINS.find((s) => s.id === skinId.value) || SKINS[0]),

    /* 当前组合的一句话描述，弹层顶部直接显示 */
    summary: computed(
      () =>
        `${nameOf(SKINS, skinId.value)} · ${nameOf(PALETTES, paletteId.value)} · ${nameOf(
          FONTS,
          fontId.value
        )}`
    )
  }
}

/**
 * 从 CSS 变量读取当前配色的实际色值。
 * 依赖 themeVersion，换配色后自动重算；ECharts 的 option 计算属性引用它即可跟着变色。
 */
export function useThemeColors() {
  return computed(() => {
    themeVersion.value
    const styles = getComputedStyle(document.documentElement)
    const read = (name) => styles.getPropertyValue(name).trim()
    const tones = [1, 2, 3, 4, 5, 6, 7, 8]
    return {
      primary: read('--retire-primary'),
      primaryDark: read('--retire-primary-dark'),
      primarySoft: read('--retire-primary-light'),
      tone: tones.map((i) => read(`--retire-tone-${i}`)),
      toneDeep: tones.map((i) => read(`--retire-tone-${i}-deep`)),
      chart: tones.map((i) => read(`--retire-chart-${i}`)),
      neutral: read('--retire-chart-neutral'),
      border: read('--retire-border'),
      text2: read('--retire-text-2'),
      text3: read('--retire-text-3'),
      surface: read('--retire-surface')
    }
  })
}
