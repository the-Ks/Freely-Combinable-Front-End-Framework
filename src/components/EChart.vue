<template>
  <div ref="chartRef" :style="{ height: height }" style="width:100%"></div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
// 按需引入：全量包 1MB+，按需后只打进实际用到的 line/pie 与必要组件
import * as echarts from 'echarts/core'
import { LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { useThemeColors } from '@/theme'

echarts.use([LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

const props = defineProps({
  option: { type: Object, required: true },
  height: { type: String, default: '300px' }
})

const chartRef = ref()
let chart = null
let observer = null

// 调色板跟随当前主题：6 档同族色 + 对应深色，换主题时一起换
const themeColors = useThemeColors()
const palette = computed(() => [...themeColors.value.chart])

function render() {
  // 页签隐藏或容器尚未撑开时不初始化，等尺寸变化后再渲染
  if (!chartRef.value || chartRef.value.clientWidth === 0) return
  if (!chart) {
    chart = echarts.init(chartRef.value)
  }
  // 图表未显式指定配色时，使用主题调色板（跟随配色轴实时切换）
  chart.setOption({ color: palette.value, ...props.option }, true)
  chart.resize()
}

function resize() {
  if (!chart) {
    render()
    return
  }
  if (chartRef.value && chartRef.value.clientWidth > 0) chart.resize()
}

onMounted(() => {
  render()
  window.addEventListener('resize', resize)
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => resize())
    observer.observe(chartRef.value)
  }
})

watch(() => props.option, () => render(), { deep: true })
// 主题切换后重绘，避免只换了 CSS 而图表还是旧色
watch(palette, () => render())

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  observer && observer.disconnect()
  chart && chart.dispose()
})
</script>
