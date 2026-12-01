import { computed } from 'vue'
import { useSettingsStore } from '@/store/modules/settings'
import {
  PALETTES,
  DARK_PALETTES,
  FONTS,
  SKINS,
  PRESETS,
  LAYOUTS,
  MODES,
  DENSITIES,
  MOTIONS,
  RADIUSES,
  MODULE_REGISTRY,
  WIDGET_SPANS,
  SCHEMES
} from '@/config/framework'

/**
 * 主题兼容层
 *
 * 老的页面只用 useTheme() 的三条轴（配色 / 字体 / 形态），新的配置中心
 * 则统一走 settings store。这里把旧 API 全部保留，内部委托给 store，
 * 这样「一次配置、多处生效」，不需要在两个地方各存一份状态。
 */
export {
  PALETTES,
  DARK_PALETTES,
  FONTS,
  SKINS,
  PRESETS,
  LAYOUTS,
  MODES,
  DENSITIES,
  MOTIONS,
  RADIUSES,
  MODULE_REGISTRY,
  WIDGET_SPANS,
  SCHEMES
}

/** 兼容旧代码里的 themeVersion.value；真正的计数在 settings store 中 */
export const themeVersion = computed(() => useSettingsStore().themeVersion)

/** 首屏恢复：main.js 在挂载前调用，避免先渲染默认值再闪一下 */
export function initTheme() {
  useSettingsStore().apply()
}

export function applyPalette(id, persist = true) {
  useSettingsStore().setPalette(id, persist)
}
export function applyFont(id, persist = true) {
  useSettingsStore().setFont(id, persist)
}
export function applySkin(id, persist = true) {
  useSettingsStore().setSkin(id, persist)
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

export function applyPreset(id) {
  useSettingsStore().applyLegacyPreset(id)
}

export function useTheme() {
  const store = useSettingsStore()
  const nameOf = (list, id) => (list.find((x) => x.id === id) || {}).name || ''

  const matchedPreset = computed(
    () =>
      PRESETS.find(
        (p) =>
          p.palette === store.config.palette &&
          p.font === store.config.font &&
          p.skin === store.config.skin
      ) || null
  )

  return {
    presets: PRESETS,
    presetId: computed(() => (matchedPreset.value ? matchedPreset.value.id : null)),
    applyPreset,

    palettes: PALETTES,
    paletteId: computed(() => store.config.palette),
    setPalette,
    palette: computed(() => PALETTES.find((p) => p.id === store.config.palette) || PALETTES[0]),

    fonts: FONTS,
    fontId: computed(() => store.config.font),
    setFont,
    font: computed(() => FONTS.find((f) => f.id === store.config.font) || FONTS[0]),

    skins: SKINS,
    skinId: computed(() => store.config.skin),
    setSkin,
    skin: computed(() => SKINS.find((s) => s.id === store.config.skin) || SKINS[0]),

    /* 新增轴也暴露出来，新页面可以直接用同一个 Hook */
    layouts: LAYOUTS,
    layoutId: computed(() => store.config.layout),
    setLayout: (id) => store.setLayout(id),

    modes: MODES,
    modeId: computed(() => store.config.mode),
    setMode: (id) => store.setMode(id),

    densities: DENSITIES,
    densityId: computed(() => store.config.density),
    setDensity: (id) => store.setDensity(id),

    schemes: SCHEMES,
    schemeId: computed(() => store.config.schemeId),
    applyScheme: (id) => store.applyScheme(id),

    /** 的一句话描述：布局 · 明暗 · 配色 · 形态 · 字体 */
    summary: computed(() => store.summary),
    oldSummary: computed(
      () =>
        `${nameOf(SKINS, store.config.skin)} · ${nameOf(PALETTES, store.config.palette)} · ${nameOf(
          FONTS,
          store.config.font
        )}`
    )
  }
}

/**
 * 从 CSS 变量读取当前配色的实际色值。
 * 依赖 themeVersion，换配色 / 自定义主色 / 切明暗后自动重算；
 * ECharts 的 option 计算属性引用它即可跟着变色。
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
