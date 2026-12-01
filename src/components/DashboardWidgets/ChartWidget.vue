<template>
  <el-card shadow="never" class="widget-card">
    <template #header>
      <div class="card-head">
        <span>趋势图</span>
        <span class="head-extra">近 7 天</span>
      </div>
    </template>
    <EChart :option="option" height="260px" />
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import EChart from '@/components/EChart.vue'
import { useThemeColors } from '@/theme'

const colors = useThemeColors()

const option = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { top: 0, right: 0, textStyle: { color: colors.value.text2 }, data: ['新入职', '离职'] },
  grid: { left: 8, right: 12, top: 34, bottom: 4, containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    axisLine: { lineStyle: { color: colors.value.border } },
    axisLabel: { color: colors.value.text3 }
  },
  yAxis: {
    type: 'value',
    splitLine: { lineStyle: { color: colors.value.border } },
    axisLabel: { color: colors.value.text3 }
  },
  series: [
    {
      name: '新入职',
      type: 'line',
      smooth: true,
      symbolSize: 6,
      data: [120, 160, 140, 210, 190, 260, 230],
      areaStyle: { opacity: 0.12 }
    },
    {
      name: '离职',
      type: 'line',
      smooth: true,
      symbolSize: 6,
      data: [60, 90, 80, 110, 100, 140, 120],
      areaStyle: { opacity: 0.08 }
    }
  ]
}))
</script>

<style scoped>
.card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.head-extra { font-size: calc(10.5px * var(--ui-font-scale)); font-weight: 400; color: var(--retire-text-3); }
</style>
