import { defineStore } from 'pinia'

/** 框架调节悬浮窗的 UI 状态（与主题配置分离，不进 framework-config） */
const STORAGE_KEY = 'frame-float-window'

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch (e) {
    return null
  }
}

const saved = load()

export const useFloatWindowStore = defineStore('floatWindow', {
  state: () => ({
    /** 首次进入默认展开，方便直接一边调节一边看真实页面 */
    visible: saved?.visible !== false,
    minimized: !!saved?.minimized,
    tab: typeof saved?.tab === 'string' ? saved.tab : 'modules',
    /** 左上角坐标；null = 首次按「右侧居中」自动计算 */
    x: typeof saved?.x === 'number' ? saved.x : null,
    y: typeof saved?.y === 'number' ? saved.y : null,
    /** 浮球左上角坐标；null = 默认停在右下角 */
    ballX: typeof saved?.ballX === 'number' ? saved.ballX : null,
    ballY: typeof saved?.ballY === 'number' ? saved.ballY : null
  }),

  actions: {
    persist() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            visible: this.visible,
            minimized: this.minimized,
            tab: this.tab,
            x: this.x,
            y: this.y,
            ballX: this.ballX,
            ballY: this.ballY
          })
        )
      } catch (e) {
        /* 隐私模式下不写盘，状态仅保留在当前会话 */
      }
    },

    open(tab) {
      if (tab) this.tab = tab
      this.visible = true
      this.minimized = false
      this.persist()
    },

    close() {
      this.visible = false
      this.persist()
    },

    toggle() {
      this.visible ? this.close() : this.open()
    },

    minimize() {
      this.minimized = true
      this.persist()
    },

    expand() {
      this.minimized = false
      this.persist()
    },

    setTab(tab) {
      this.tab = tab
      this.persist()
    },

    setPosition(x, y) {
      this.x = Math.round(x)
      this.y = Math.round(y)
      this.persist()
    },

    setBallPosition(x, y) {
      this.ballX = Math.round(x)
      this.ballY = Math.round(y)
      this.persist()
    }
  }
})
