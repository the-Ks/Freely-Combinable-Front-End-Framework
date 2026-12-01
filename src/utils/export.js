/**
 * 前端导出：CSV（带 BOM，Excel 打开中文不乱码）。
 * 大数据量（> 5000 行）提示走服务端导出，避免浏览器卡死。
 */

function escapeCell(value) {
  if (value === null || value === undefined) return ''
  const text = String(value)
  // 含逗号/引号/换行时整体加引号并转义内部引号
  if (/[",\r\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"'
  return text
}

/**
 * 导出为 CSV 并触发下载
 * @param {Array<Object>} rows 数据行
 * @param {Array<string>} columns 列定义 [{ label, prop }]
 * @param {string} filename 文件名（可不含 .csv 后缀）
 */
export function exportCsv(rows, columns, filename = '导出数据') {
  if (!rows?.length) return false
  if (rows.length > 5000) {
    return { ok: false, reason: '数据量超过 5000 行，建议由服务端导出' }
  }
  const head = columns.map((c) => escapeCell(c.label)).join(',')
  const body = rows
    .map((row) => columns.map((c) => escapeCell(row[c.prop])).join(','))
    .join('\r\n')
  // BOM：Excel 依赖它识别 UTF-8，否则中文列名乱码
  const blob = new Blob(['\uFEFF' + head + '\r\n' + body], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = /\.csv$/i.test(filename) ? filename : filename + '.csv'
  a.click()
  URL.revokeObjectURL(url)
  return { ok: true }
}
