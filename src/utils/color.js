/**
 * 运行时配色计算
 *
 * 用途：用户在配置面板里自定义主色时，用 JS 复刻 theme.scss 里的
 * palette mixin，生成同一组 CSS 变量；写在 html 的 inline style 上，
 * 优先级高于 html[data-palette='xxx']，清除主色后即回退到内置配色。
 *
 * 不引入 color 库：几个简单转换够用，也避免为了一个色板多装依赖。
 */

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

export function normalizeHex(value) {
  if (typeof value !== 'string') return ''
  const hex = value.trim().replace(/^#/, '')
  return /^[0-9a-fA-F]{6}$/.test(hex) ? '#' + hex.toLowerCase() : ''
}

export function hexToRgb(hex) {
  const h = normalizeHex(hex) || '#000000'
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16)
  }
}

export function rgbToHex({ r, g, b }) {
  const part = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0')
  return '#' + part(r) + part(g) + part(b)
}

/** weight 是第二个颜色的占比，0 = 返回 a，1 = 返回 b */
export function mix(a, b, weight) {
  const ca = hexToRgb(a)
  const cb = hexToRgb(b)
  const w = clamp(weight, 0, 1)
  return rgbToHex({
    r: ca.r + (cb.r - ca.r) * w,
    g: ca.g + (cb.g - ca.g) * w,
    b: ca.b + (cb.b - ca.b) * w
  })
}

/** WCAG 相对亮度，用来决定色块上该用白字还是深墨字 */
export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  const channel = (v) => {
    const x = v / 255
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function isLight(hex) {
  return luminance(hex) > 0.6
}

function hexToHsl(hex) {
  const { r, g, b } = hexToRgb(hex)
  const rr = r / 255
  const gg = g / 255
  const bb = b / 255
  const max = Math.max(rr, gg, bb)
  const min = Math.min(rr, gg, bb)
  const d = max - min
  let h = 0
  if (d !== 0) {
    if (max === rr) h = ((gg - bb) / d) % 6
    else if (max === gg) h = (bb - rr) / d + 2
    else h = (rr - gg) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  const l = (max + min) / 2
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  return [h, s * 100, l * 100]
}

function hslToHex(h, s, l) {
  const hh = ((h % 360) + 360) % 360
  const ss = clamp(s, 0, 100) / 100
  const ll = clamp(l, 0, 100) / 100
  const c = (1 - Math.abs(2 * ll - 1)) * ss
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1))
  const m = ll - c / 2
  let rgb
  if (hh < 60) rgb = [c, x, 0]
  else if (hh < 120) rgb = [x, c, 0]
  else if (hh < 180) rgb = [0, c, x]
  else if (hh < 240) rgb = [0, x, c]
  else if (hh < 300) rgb = [x, 0, c]
  else rgb = [c, 0, x]
  return rgbToHex({
    r: (rgb[0] + m) * 255,
    g: (rgb[1] + m) * 255,
    b: (rgb[2] + m) * 255
  })
}

/** 以主色为基准，绕色环取 8 个邻近色，保持「多色块但不打架」 */
function analogousTones(base) {
  const [h, s, l] = hexToHsl(base)
  const deltas = [0, 26, -26, 52, -52, 78, -78, 104]
  return deltas.map((delta, i) =>
    hslToHex(
      h + delta,
      clamp(s + (i % 2 === 0 ? 4 : -3), 18, 82),
      clamp(l + (i % 3 === 0 ? 0 : i % 3 === 1 ? 5 : -5), 28, 72)
    )
  )
}

/**
 * 生成与 theme.scss 同名的一组 CSS 变量。
 * @param {string} primary 主色 #rrggbb
 * @param {string} surface 当前配色的表面色，用于派生浅色与柔和色
 */
export function generatePrimaryVars(primary, surface = '#ffffff') {
  const base = normalizeHex(primary) || '#7e9cb5'
  const surfaceHex = normalizeHex(surface) || '#ffffff'
  const [h, s, l] = hexToHsl(base)
  const tones = analogousTones(base)
  const fg = isLight(base) ? '#1b2334' : '#ffffff'
  const primaryText = isLight(base) ? mix('#000000', base, 0.24) : mix(base, '#ffffff', 0.18)
  const { r, g, b } = hexToRgb(base)
  const accent = hexToRgb(tones[3])

  const vars = {
    '--retire-primary': base,
    '--retire-primary-dark': mix(base, '#000000', 0.18),
    '--retire-primary-light': mix(surfaceHex, base, 0.1),
    '--retire-primary-text': primaryText,
    '--retire-primary-fg': fg,
    '--retire-glow-rgb': `${r} ${g} ${b}`,
    '--retire-accent-rgb': `${accent.r} ${accent.g} ${accent.b}`
  }

  tones.forEach((tone, i) => {
    const n = i + 1
    vars[`--retire-tone-${n}`] = tone
    vars[`--retire-tone-${n}-deep`] = mix(tone, '#000000', 0.14)
    vars[`--retire-tone-${n}-fg`] = isLight(tone) ? '#1b2334' : '#ffffff'
    vars[`--retire-tone-${n}-soft`] = mix(surfaceHex, tone, 0.86)
    vars[`--retire-chart-${n}`] = mix(tone, '#000000', 0.12)
  })

  vars['--retire-chart-neutral'] = mix(surfaceHex, mix('#000000', base, 0.3), 0.42)
  vars['--el-color-primary'] = base
  vars['--el-color-primary-light-3'] = mix(surfaceHex, base, 0.3)
  vars['--el-color-primary-light-5'] = mix(surfaceHex, base, 0.5)
  vars['--el-color-primary-light-7'] = mix(surfaceHex, base, 0.7)
  vars['--el-color-primary-light-8'] = mix(surfaceHex, base, 0.8)
  vars['--el-color-primary-light-9'] = mix(surfaceHex, base, 0.9)
  vars['--el-color-primary-dark-2'] = mix(base, '#000000', 0.18)

  // 保留 h/s/l 的导出，配置面板用来显示主色信息
  return { vars, hsl: { h: Math.round(h), s: Math.round(s), l: Math.round(l) }, tones }
}

export const PRIMARY_VAR_NAMES = Object.keys(generatePrimaryVars('#7e9cb5', '#ffffff').vars)
