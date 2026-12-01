/**
 * 轻量 Markdown 渲染器
 *
 * 只覆盖文档用到的语法：标题 / 段落 / 粗体 / 行内代码 / 代码块 /
 * 引用 / 无序有序列表 / 表格 / 分隔线。
 * 不引入第三方库，避免为一个文档页增加体积。
 *
 * 安全：所有文本先 escapeHtml；链接额外做协议白名单，防止接入用户文档后
 * [x](javascript:...) 一类协议注入。
 */

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * 链接协议白名单：仅允许 http(s) / mailto / 站内相对路径 / 锚点。
 * javascript: / data: / vbscript: 等危险协议降级为纯文本，避免 XSS。
 * 输入的 url 已经过 escapeHtml，不含原始引号与尖括号。
 */
function safeHref(url) {
  const u = url.trim()
  return /^(https?:\/\/|mailto:|\/|#|\.\/|\.\.\/)/i.test(u) ? u : ''
}

/** 行内：**粗体**、`代码`、[文本](链接) */
function inline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, url) => {
      const href = safeHref(url)
      return href ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>` : label
    })
}

function renderTable(rows) {
  const cells = rows.map((r) => r.split('|').slice(1, -1).map((c) => c.trim()))
  const head = cells[0]
  /* 第二行是表头分隔行（|---|:---:|---:|），只用来决定列对齐，不能渲染成数据行 */
  const align = (cells[1] || []).map((c) => {
    const left = c.startsWith(':')
    const right = c.endsWith(':')
    if (left && right) return 'center'
    if (right) return 'right'
    if (left) return 'left'
    return ''
  })
  const body = cells.slice(2)
  const colCount = head.length
  const attr = (i) => (align[i] ? ` style="text-align:${align[i]}"` : '')
  let html = '<div class="md-table-wrap"><table class="md-table"><thead><tr>'
  head.forEach((c, i) => { html += `<th${attr(i)}>${inline(c)}</th>` })
  html += '</tr></thead><tbody>'
  body.forEach((r) => {
    html += '<tr>'
    for (let i = 0; i < colCount; i++) {
      html += `<td${attr(i)}>${inline(r[i] || '')}</td>`
    }
    html += '</tr>'
  })
  return html + '</tbody></table></div>'
}

export function renderMarkdown(md) {
  if (!md) return ''
  const lines = md.replace(/\r\n/g, '\n').split('\n')
  const out = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // 代码块
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3)
      const buf = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) { buf.push(lines[i]); i++ }
      i++ // 跳过结束 ```
      out.push(`<pre class="md-code${lang ? ' lang-' + lang : ''}"><code>${escapeHtml(buf.join('\n'))}</code></pre>`)
      continue
    }

    // 表格：| 头 | 头 | 下一行必须是分隔行
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+\|/.test(lines[i + 1].trim())) {
      const rows = []
      while (i < lines.length && lines[i].trim().startsWith('|')) { rows.push(lines[i]); i++ }
      out.push(renderTable(rows))
      continue
    }

    // 标题
    const heading = line.match(/^(#{1,4})\s+(.*)$/)
    if (heading) {
      const level = heading[1].length
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`)
      i++
      continue
    }

    // 分隔线
    if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
      out.push('<hr class="md-hr">')
      i++
      continue
    }

    // 引用
    if (line.trim().startsWith('>')) {
      const buf = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        buf.push(lines[i].trim().replace(/^>\s?/, ''))
        i++
      }
      out.push(`<blockquote class="md-quote">${inline(buf.join(' '))}</blockquote>`)
      continue
    }

    // 无序列表
    if (/^\s*[-*]\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\s*[-*]\s+/, ''))}</li>`)
        i++
      }
      out.push(`<ul class="md-ul">${items.join('')}</ul>`)
      continue
    }

    // 有序列表
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`)
        i++
      }
      out.push(`<ol class="md-ol">${items.join('')}</ol>`)
      continue
    }

    // 空行
    if (!line.trim()) { i++; continue }

    // 段落：连续非空行合并
    const buf = [line]
    i++
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|```|\||>\s*[-*]\s|>\s*\d+\.\s)/.test(lines[i])) {
      buf.push(lines[i])
      i++
    }
    out.push(`<p>${inline(buf.join(' '))}</p>`)
  }
  return out.join('\n')
}
