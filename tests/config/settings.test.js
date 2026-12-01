import { describe, expect, it } from 'vitest'
import { defaultConfig, normalizeConfig } from '@/config/framework'

describe('defaultConfig', () => {
  it('包含多页签开关等新字段', () => {
    expect(defaultConfig().tagsView).toBe(true)
  })
  it('模块清单非空且全部启用', () => {
    const modules = defaultConfig().modules
    expect(modules.length).toBeGreaterThan(0)
    expect(modules.every((m) => m.enabled)).toBe(true)
  })
})

describe('normalizeConfig', () => {
  it('空输入回退默认配置', () => {
    expect(normalizeConfig(null)).toEqual(defaultConfig())
  })
  it('非法枚举值回退默认（而不是透传脏值）', () => {
    const c = normalizeConfig({ palette: 'not-exist', layout: 'nope' })
    expect(c.palette).toBe(defaultConfig().palette)
    expect(c.layout).toBe(defaultConfig().layout)
  })
  it('tagsView 缺省时取默认值，传布尔则保留', () => {
    expect(normalizeConfig({}).tagsView).toBe(true)
    expect(normalizeConfig({ tagsView: false }).tagsView).toBe(false)
  })
  it('fontScale 越界被夹紧', () => {
    expect(normalizeConfig({ fontScale: 5 }).fontScale).toBe(1.4)
    expect(normalizeConfig({ fontScale: 0.1 }).fontScale).toBe(0.85)
  })
  it('recent 只保留合法项且最多 8 条', () => {
    const c = normalizeConfig({
      recent: [
        { path: '/a', title: '甲' },
        { path: '/b' },
        null,
        { path: '/c', title: '丙' }
      ]
    })
    expect(c.recent).toHaveLength(2)
  })
})
