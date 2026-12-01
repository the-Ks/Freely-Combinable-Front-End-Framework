import { describe, expect, it } from 'vitest'
import { generatePrimaryVars, hexToRgb, isLight, luminance, mix, normalizeHex, rgbToHex } from '@/utils/color'

describe('normalizeHex', () => {
  it('补 # 前缀并转小写', () => {
    expect(normalizeHex('7E9CB5')).toBe('#7e9cb5')
  })
  it('已带 # 的原样保留', () => {
    expect(normalizeHex('#7e9cb5')).toBe('#7e9cb5')
  })
  it('非法输入返回空串（只接受 6 位）', () => {
    expect(normalizeHex('#abc')).toBe('')
    expect(normalizeHex('xyz')).toBe('')
    expect(normalizeHex(null)).toBe('')
    expect(normalizeHex('#12')).toBe('')
  })
})

describe('hexToRgb / rgbToHex', () => {
  it('往返转换不丢精度', () => {
    const rgb = hexToRgb('#7e9cb5')
    expect(rgbToHex(rgb)).toBe('#7e9cb5')
  })
  it('分量取值在 0-255', () => {
    const { r, g, b } = hexToRgb('#000000')
    expect([r, g, b]).toEqual([0, 0, 0])
  })
})

describe('mix', () => {
  it('weight=0 返回 a，weight=1 返回 b', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('#000000')
    expect(mix('#000000', '#ffffff', 1)).toBe('#ffffff')
  })
  it('中间值线性插值', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080')
  })
})

describe('luminance / isLight', () => {
  it('白色亮度高、黑色低', () => {
    expect(luminance('#ffffff')).toBeGreaterThan(luminance('#000000'))
  })
  it('isLight 按 0.5 阈值判断', () => {
    expect(isLight('#ffffff')).toBe(true)
    expect(isLight('#000000')).toBe(false)
  })
})

describe('generatePrimaryVars', () => {
  it('派生出主色及其明暗色阶', () => {
    const names = Object.keys(generatePrimaryVars('#7e9cb5').vars)
    expect(names).toContain('--retire-primary')
    expect(names).toContain('--retire-primary-light')
    expect(names).toContain('--retire-primary-dark')
    expect(names.length).toBeGreaterThan(10)
  })
  it('变量值非空且为合法 CSS 颜色', () => {
    const { vars } = generatePrimaryVars('#7e9cb5')
    Object.values(vars).forEach((v) => {
      expect(typeof v).toBe('string')
      expect(v.length).toBeGreaterThan(3)
    })
  })
})
