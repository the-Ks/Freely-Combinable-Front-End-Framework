import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ejectCurrentProject } from './eject'

/** 导出成品的交互壳：确认 → 生成 → 下载 → 提示，悬浮窗与完整调节页共用 */
export function useEject() {
  const ejecting = ref(false)

  async function eject(config) {
    try {
      await ElMessageBox.confirm(
        '将按当前配置生成一套独立前端工程：不含任何调节入口，配置固化在代码里。导出后界面不可再调，只能改代码。',
        '导出成品',
        {
          type: 'warning',
          confirmButtonText: '生成并下载',
          cancelButtonText: '再调调'
        }
      )
    } catch {
      return
    }

    ejecting.value = true
    try {
      const res = await ejectCurrentProject(config)
      ElMessage({
        type: 'success',
        duration: 6000,
        message: `已生成 ${res.filename}（${res.fileCount} 个文件，${(res.bytes / 1024 / 1024).toFixed(1)} MB）`
      })
    } catch (e) {
      console.error('[eject]', e)
      ElMessage.error(`导出失败：${e.message || '未知错误'}`)
    } finally {
      ejecting.value = false
    }
  }

  return { ejecting, eject }
}
