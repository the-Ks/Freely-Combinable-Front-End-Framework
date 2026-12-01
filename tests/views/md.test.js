import { describe, expect, it } from 'vitest'
import { renderMarkdown } from '@/views/docs/md'

describe('renderMarkdown 链接协议白名单', () => {
  it('保留安全协议链接', () => {
    expect(renderMarkdown('[站点](https://example.com)')).toContain('href="https://example.com"')
    expect(renderMarkdown('[邮件](mailto:a@b.com)')).toContain('href="mailto:a@b.com"')
    expect(renderMarkdown('[站内](/docs)')).toContain('href="/docs"')
    expect(renderMarkdown('[锚点](#top)')).toContain('href="#top"')
  })

  it('危险协议降级为纯文本', () => {
    const js = renderMarkdown('[点我](javascript:alert(1))')
    expect(js).not.toContain('<a ')
    expect(js).toContain('点我')
    const data = renderMarkdown('[点我](data:text/html;base64,PHNjcmlwdD4=)')
    expect(data).not.toContain('href="data:')
  })

  it('文本与属性中的特殊字符被转义', () => {
    expect(renderMarkdown('<script>alert(1)</script>')).not.toContain('<script>')
    expect(renderMarkdown('[x](" onmouseover="alert(1))')).not.toContain('onmouseover="alert')
  })

  it('安全链接带 noopener noreferrer', () => {
    expect(renderMarkdown('[x](https://example.com)')).toContain('rel="noopener noreferrer"')
  })
})
