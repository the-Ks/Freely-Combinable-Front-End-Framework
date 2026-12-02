import { defineStore } from 'pinia'
import {
  CONFIG_VERSION,
  STORAGE_KEY,
  LEGACY_KEYS,
  PALETTES,
  FONTS,
  SKINS,
  PRESETS,
  LAYOUTS,
  MODES,
  DENSITIES,
  MOTIONS,
  RADIUSES,
  CONTENT_WIDTHS,
  SIDEBAR_THEMES,
  TAGS_STYLES,
  MODULE_REGISTRY,
  WIDGET_SPANS,
  SCHEMES,
  defaultConfig,
  normalizeConfig
} from '@/config/framework'
import { generatePrimaryVars, normalizeHex, PRIMARY_VAR_NAMES } from '@/utils/color'

function safeGet(key) {
  try {
    return localStorage.getItem(key)
  } catch (e) {
    return null
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch (e) {
    /* 隐私模式下 localStorage 不可用，配置仅保留在当前会话 */
  }
}

/** 首次启动读取旧版三把钥匙，以及更早的「整套风格」钥匙 */
function loadConfig() {
  const raw = safeGet(STORAGE_KEY)
  if (raw) {
    try {
      return normalizeConfig(JSON.parse(raw))
    } catch (e) {
      /* 配置损坏时回退，不让整个应用起不来 */
    }
  }

  const legacy = {}
  const legacyStyle = safeGet(LEGACY_KEYS.style)
  if (legacyStyle) {
    const preset = PRESETS.find((p) => p.id === legacyStyle)
    if (preset) {
      legacy.palette = preset.palette
      legacy.font = preset.font
      legacy.skin = preset.skin
    }
  }
  Object.keys(LEGACY_KEYS).forEach((key) => {
    const value = safeGet(LEGACY_KEYS[key])
    if (value) legacy[key] = value
  })
  return normalizeConfig(legacy)
}

const VALIDATORS = {
  palette: (v) => PALETTES.some((x) => x.id === v),
  font: (v) => FONTS.some((x) => x.id === v),
  skin: (v) => SKINS.some((x) => x.id === v),
  layout: (v) => LAYOUTS.some((x) => x.id === v),
  mode: (v) => MODES.some((x) => x.id === v),
  density: (v) => DENSITIES.some((x) => x.id === v),
  motion: (v) => MOTIONS.some((x) => x.id === v),
  radius: (v) => RADIUSES.some((x) => x.id === v),
  contentWidth: (v) => CONTENT_WIDTHS.some((x) => x.id === v),
  sidebarTheme: (v) => SIDEBAR_THEMES.some((x) => x.id === v),
  tagsStyle: (v) => TAGS_STYLES.some((x) => x.id === v)
}

const SCHEME_KEYS = [
  'palette',
  'font',
  'skin',
  'layout',
  'mode',
  'density',
  'motion',
  'radius',
  'fontScale',
  'radiusScale',
  'primaryOverride',
  'showBreadcrumb',
  'showHomeButton',
  'sidebarCollapsed',
  'tagsView',
  'modules',
  'sidebarWidth',
  'sidebarTheme',
  'headerHeight',
  'menuAccordion',
  'showMenuIcon',
  'contentWidth',
  'contentPad',
  'tagsStyle',
  'showFooter',
  'showLogo'
]

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)].id
}

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    config: loadConfig(),
    /** 每次影响 JS 取色（ECharts / 自定义主色）时 +1，供计算属性重新求值 */
    themeVersion: 0
  }),

  getters: {
    enabledModules: (state) => state.config.modules.filter((m) => m.enabled),
    activeScheme: (state) => SCHEMES.find((s) => s.id === state.config.schemeId) || null,
    summary: (state) => {
      const nameOf = (list, id) => (list.find((x) => x.id === id) || {}).name || ''
      return [
        nameOf(LAYOUTS, state.config.layout),
        nameOf(MODES, state.config.mode),
        nameOf(PALETTES, state.config.palette),
        nameOf(SKINS, state.config.skin),
        nameOf(FONTS, state.config.font)
      ].join(' · ')
    }
  },

  actions: {
    /** 把配置写到 html 上：CSS 变量负责观感，data-* 负责布局/密度等结构性分支 */
    apply() {
      if (typeof document === 'undefined') return
      const root = document.documentElement
      const c = this.config
      const attrs = {
        'data-palette': c.palette,
        'data-font': c.font,
        'data-skin': c.skin,
        'data-layout': c.layout,
        'data-mode': c.mode,
        'data-density': c.density,
        'data-motion': c.motion,
        'data-radius': c.radius,
        'data-sidebar-theme': c.sidebarTheme,
        'data-tags-style': c.tagsStyle,
        'data-menu-icon': c.showMenuIcon ? 'on' : 'off',
        'data-scheme': c.schemeId || 'custom'
      }
      Object.entries(attrs).forEach(([key, value]) => {
        if (value) root.setAttribute(key, value)
        else root.removeAttribute(key)
      })
      root.style.setProperty('--font-scale-user', String(c.fontScale))
      root.style.setProperty('--ui-radius-scale', String(c.radiusScale))
      root.style.setProperty('--fw-sidebar-w', `${c.sidebarWidth || 220}px`)
      root.style.setProperty('--fw-content-pad', `${c.contentPad || 0}px`)
      root.style.setProperty('--fw-header-h', `${c.headerHeight || 64}px`)
      const maxMap = { wide: '1600px', boxed: '1280px', narrow: '1080px' }
      if (maxMap[c.contentWidth]) root.style.setProperty('--fw-content-max', maxMap[c.contentWidth])
      else root.style.removeProperty('--fw-content-max')

      PRIMARY_VAR_NAMES.forEach((name) => root.style.removeProperty(name))
      if (c.primaryOverride) {
        // 派生色要基于「当前」表面色：同一主色在浅色与暗色下深浅不同
        const styles = getComputedStyle(root)
        const surface = styles.getPropertyValue('--retire-surface').trim() || '#ffffff'
        const { vars } = generatePrimaryVars(c.primaryOverride, surface)
        Object.entries(vars).forEach(([name, value]) => root.style.setProperty(name, value))
      }
    },

    persist() {
      safeSet(STORAGE_KEY, JSON.stringify({ ...this.config, version: CONFIG_VERSION }))
      // 与旧版钥匙保持同步，万一有人还从旧键读取也不会拿到过期值
      safeSet(LEGACY_KEYS.palette, this.config.palette)
      safeSet(LEGACY_KEYS.font, this.config.font)
      safeSet(LEGACY_KEYS.skin, this.config.skin)
    },

    commit() {
      this.apply()
      this.persist()
    },

    markCustom() {
      if (this.config.schemeId) this.config.schemeId = null
    },

    /** 通用单值设置；persist=false 供首屏恢复使用，不重复写盘 */
    setTheme(key, value, persist = true) {
      if (!VALIDATORS[key] || !VALIDATORS[key](value)) return
      if (this.config[key] === value) return
      this.config[key] = value
      if (persist) this.markCustom()
      if (['palette', 'mode'].includes(key)) this.themeVersion += 1
      this.commit()
    },

    setPalette(id, persist = true) {
      this.setTheme('palette', id, persist)
    },
    setFont(id, persist = true) {
      this.setTheme('font', id, persist)
    },
    setSkin(id, persist = true) {
      this.setTheme('skin', id, persist)
    },
    setLayout(id, persist = true) {
      this.setTheme('layout', id, persist)
    },
    setMode(id, persist = true) {
      this.setTheme('mode', id, persist)
    },
    setDensity(id, persist = true) {
      this.setTheme('density', id, persist)
    },
    setMotion(id, persist = true) {
      this.setTheme('motion', id, persist)
    },
    setRadius(id, persist = true) {
      this.setTheme('radius', id, persist)
    },

    setNumber(key, value, min, max, persist = true) {
      const n = Number(value)
      if (!Number.isFinite(n)) return
      this.config[key] = Math.min(max, Math.max(min, n))
      if (persist) this.markCustom()
      this.commit()
    },

    setFontScale(value, persist = true) {
      this.setNumber('fontScale', value, 0.85, 1.4, persist)
    },
    setRadiusScale(value, persist = true) {
      this.setNumber('radiusScale', value, 0.6, 1.8, persist)
    },
    setSidebarWidth(value, persist = true) {
      this.setNumber('sidebarWidth', value, 180, 280, persist)
    },
    setContentPad(value, persist = true) {
      this.setNumber('contentPad', value, 0, 32, persist)
    },
    setContentWidth(id, persist = true) {
      this.setTheme('contentWidth', id, persist)
    },
    setSidebarTheme(id, persist = true) {
      this.setTheme('sidebarTheme', id, persist)
    },
    setTagsStyle(id, persist = true) {
      this.setTheme('tagsStyle', id, persist)
    },
    setHeaderHeight(value, persist = true) {
      this.setNumber('headerHeight', value, 48, 76, persist)
    },

    setToggle(key, value, persist = true) {
      if (!(key in this.config) || typeof value !== 'boolean') return
      this.config[key] = value
      if (persist) this.markCustom()
      this.commit()
    },

    setPrimary(hex, persist = true) {
      const next = normalizeHex(hex)
      // 输入过程中可能只有 3 位，此时忽略，避免把已有主色清掉；清空字符串则还原
      if (hex && String(hex).trim() && !next) return
      if (this.config.primaryOverride === next) return
      this.config.primaryOverride = next
      this.themeVersion += 1
      if (persist) this.markCustom()
      this.commit()
    },

    clearPrimary(persist = true) {
      this.setPrimary('', persist)
    },

    /* ================= 模块编排 ================= */

    toggleModule(id, persist = true) {
      const m = this.config.modules.find((x) => x.id === id)
      if (!m) return
      m.enabled = !m.enabled
      if (persist) this.markCustom()
      this.commit()
    },

    setModuleSpan(id, span, persist = true) {
      const m = this.config.modules.find((x) => x.id === id)
      if (!m || !WIDGET_SPANS.some((s) => s.value === span)) return
      m.span = span
      if (persist) this.markCustom()
      this.commit()
    },

    /** 原生拖拽排序：把 fromId 插到 toId 的位置，模块注册表顺序始终兜底 */
    moveModule(fromId, toId, persist = true) {
      const list = this.config.modules
      const from = list.findIndex((m) => m.id === fromId)
      const to = list.findIndex((m) => m.id === toId)
      if (from < 0 || to < 0 || from === to) return
      const [item] = list.splice(from, 1)
      list.splice(to, 0, item)
      if (persist) this.markCustom()
      this.commit()
    },

    /** 无障碍兜底：不使用拖拽时也能调整顺序 */
    shiftModule(id, delta) {
      const list = this.config.modules
      const index = list.findIndex((m) => m.id === id)
      const next = index + delta
      if (index < 0 || next < 0 || next >= list.length) return
      const [item] = list.splice(index, 1)
      list.splice(next, 0, item)
      this.markCustom()
      this.commit()
    },

    /* ================= 整套方案 / 高级操作 ================= */

    applyScheme(id) {
      const scheme = SCHEMES.find((s) => s.id === id)
      if (!scheme) return
      this.config = normalizeConfig({ ...this.config, ...scheme.config, schemeId: id })
      this.themeVersion += 1
      this.commit()
    },

    /** 老的三轴预设：只改配色 / 字体 / 形态，不动布局等新轴 */
    applyLegacyPreset(id) {
      const preset = PRESETS.find((p) => p.id === id)
      if (!preset) return
      this.config.palette = preset.palette
      this.config.font = preset.font
      this.config.skin = preset.skin
      this.markCustom()
      this.themeVersion += 1
      this.commit()
    },

    randomize() {
      const next = {
        ...this.config,
        palette: pickRandom(PALETTES),
        font: pickRandom(FONTS),
        skin: pickRandom(SKINS),
        layout: pickRandom(LAYOUTS),
        mode: pickRandom(MODES),
        density: pickRandom(DENSITIES),
        motion: pickRandom(MOTIONS),
        radius: pickRandom(RADIUSES),
        primaryOverride: '',
        schemeId: null
      }
      this.config = normalizeConfig(next)
      this.themeVersion += 1
      this.commit()
    },

    reset() {
      this.config = defaultConfig()
      this.themeVersion += 1
      this.commit()
    },

    trackRoute(path, title) {
      if (!path || !title) return
      const recent = this.config.recent.filter((r) => r.path !== path)
      recent.unshift({ path, title })
      this.config.recent = recent.slice(0, 8)
      // 最近访问不属于方案的一部分，不改变 schemeId
      this.persist()
    },

    /**
     * 打开全局「框架调节」悬浮窗：不跳页，调节时当前页面保持可见，改动实时生效。
     * 动态引入避免 store 之间形成依赖环。
     * tab 用于直接定位到某一组（modules / layout / palette / theme / typography / advanced）。
     */
    openSettings(tab = 'modules') {
      import('./floatWindow').then(({ useFloatWindowStore }) => useFloatWindowStore().open(tab)).catch(() => {})
    },

    exportConfig() {
      return JSON.stringify(this.config, null, 2)
    },

    importConfig(text) {
      try {
        const parsed = JSON.parse(text)
        if (!parsed || typeof parsed !== 'object') return false
        this.config = normalizeConfig(parsed)
        this.themeVersion += 1
        this.commit()
        return true
      } catch (e) {
        return false
      }
    },

    downloadConfig() {
      if (typeof document === 'undefined') return
      const blob = new Blob([this.exportConfig()], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'framework-config.json'
      a.click()
      URL.revokeObjectURL(url)
    }
  }
})
