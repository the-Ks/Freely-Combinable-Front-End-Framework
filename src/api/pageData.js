/**
 * 演示用异步取数：mock 数据包一层网络延迟，让骨架屏真实可见。
 * 接真实后端时把这里的 sleep 换成 service 调用即可，页面代码不用动。
 */
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** 模拟分页接口：返回 { rows, total }，与 request.page 的形状一致 */
export async function fetchPageRows(generate, delay = 420) {
  await sleep(delay)
  const rows = generate()
  return { rows, total: rows.length }
}
