<template>
  <div class="page">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          人力数据
          <el-tag size="small" effect="plain">数据分析</el-tag>
        </h2>
        <p class="page-desc">汇总K科技人员规模、招聘进度与部门分布，图表配色跟随当前主题自动切换。</p>
      </div>
      <div class="page-actions">
        <el-button v-permission="PERM.ANALYSIS_EXPORT" size="small" @click="onExport"><el-icon><Download /></el-icon>导出数据</el-button>
        <el-button size="small" type="primary" plain @click="onRefresh">刷新</el-button>
      </div>
    </header>

    <!-- 筛选 -->
    <section class="panel">
      <div class="panel-body">
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">统计周期</span>
            <el-date-picker
              v-model="range"
              size="small"
              type="daterange"
              value-format="YYYY-MM-DD"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 236px"
            />
          </div>
          <div class="filter-item">
            <span class="filter-label">统计维度</span>
            <el-select v-model="dimension" size="small" style="width: 132px">
              <el-option label="部门" value="部门" />
              <el-option label="岗位" value="岗位" />
              <el-option label="在职状态" value="在职状态" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">对比方式</span>
            <el-radio-group v-model="compare" size="small">
              <el-radio-button value="环比">环比</el-radio-button>
              <el-radio-button value="同比">同比</el-radio-button>
            </el-radio-group>
          </div>
          <div class="filter-actions">
            <el-button size="small" type="primary" @click="onRefresh">查询</el-button>
          </div>
        </div>
      </div>
    </section>

    <!-- 指标卡与图表：首屏骨架占位 -->
    <skeleton-chart v-if="loading" />
    <template v-else>
    <!-- 指标卡 -->
    <div class="stat-grid">
      <div v-for="(s, i) in stats" :key="s.label" class="stat-card" :class="`tone-${i + 1}`">
        <div class="stat-title">{{ s.label }}</div>
        <div class="stat-value">{{ s.value }}</div>
        <div class="stat-extra">{{ s.extra }}</div>
      </div>
    </div>

    <!-- 图表 -->
    <div class="chart-grid">
      <section class="panel">
        <div class="panel-head">
          <div class="panel-title">招聘趋势 <span class="panel-sub">近 7 天</span></div>
          <el-tag size="small" effect="plain">折线</el-tag>
        </div>
        <div class="panel-body">
          <EChart :option="lineOption" height="268px" />
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <div class="panel-title">人员分布 <span class="panel-sub">按部门拆分</span></div>
          <el-tag size="small" effect="plain">环形</el-tag>
        </div>
        <div class="panel-body">
          <EChart :option="pieOption" height="268px" />
        </div>
      </section>
    </div>

    <!-- 排行榜 -->
    <section class="panel">
      <div class="panel-head">
        <div class="panel-title">部门人力排行 <span class="panel-sub">按在职人数降序</span></div>
        <el-button link type="primary" @click="onMore">查看全部</el-button>
      </div>
      <div class="panel-body is-flush">
        <el-table :data="ranking" size="small" row-key="name">
          <el-table-column type="index" label="#" width="52" />
          <el-table-column prop="name" label="部门" min-width="150" />
          <el-table-column prop="type" label="统计维度" width="110">
            <template #default="{ row }">
              <el-tag size="small" effect="plain">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="value" label="在职人数" width="110" sortable />
          <el-table-column label="占比" min-width="200">
            <template #default="{ row }">
              <div class="rank-bar">
                <el-progress :percentage="row.percent" :show-text="false" :stroke-width="6" />
                <span class="rank-num">{{ row.percent }}%</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="trend" label="趋势" width="100">
            <template #default="{ row }">
              <span :class="row.trend >= 0 ? 'up' : 'down'">{{ row.trend >= 0 ? '+' : '' }}{{ row.trend }}%</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </section>
    </template>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageAnalysis' })
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import EChart from '@/components/EChart.vue'
import { useThemeColors } from '@/theme'
import { useLoading } from '@/composables/useLoading'
import { sleep } from '@/api/pageData'
import { PERM } from '@/config/permissions'
import { DEPT_STATS } from '@/config/demoData'
import SkeletonChart from '@/components/Skeleton/SkeletonChart.vue'

const colors = useThemeColors()

/** 首屏骨架：指标卡与图表区整体占位 */
const loading = useLoading(true)
onMounted(async () => {
  await sleep(560)
  loading.value = false
})
const range = ref(['2026-11-01', '2026-11-30'])
const dimension = ref('部门')
const compare = ref('环比')

const stats = [
  { label: '在职员工', value: '254', extra: '较上期 +8.2%' },
  { label: '本月新入职', value: '18', extra: '较上期 +3.6%' },
  { label: '考勤达标率', value: '98.4%', extra: '较上期 +1.1%' },
  { label: '待处理审批', value: '12', extra: '较上期 -2.4%' }
]

const WEEK = ['11-24', '11-25', '11-26', '11-27', '11-28', '11-29', '11-30']

const lineOption = computed(() => {
  const c = colors.value
  return {
    grid: { left: 6, right: 30, top: 38, bottom: 4, containLabel: true },
    tooltip: { trigger: 'axis' },
    legend: { right: 0, top: 0, icon: 'roundRect', itemWidth: 9, itemHeight: 9, textStyle: { color: c.text2 } },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: WEEK,
      axisLine: { lineStyle: { color: c.border } },
      axisTick: { show: false },
      axisLabel: { color: c.text3 }
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: c.text3 },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } }
    },
    series: [
      {
        name: '新入职',
        type: 'line',
        smooth: true,
        symbolSize: 6,
        lineStyle: { width: 2.4 },
        areaStyle: { opacity: 0.12 },
        data: [820, 932, 901, 1290, 1330, 1120, 1450]
      },
      {
        name: '离职',
        type: 'line',
        smooth: true,
        symbolSize: 6,
        lineStyle: { width: 2.4 },
        areaStyle: { opacity: 0.1 },
        data: [620, 732, 801, 934, 1090, 930, 1120]
      }
    ]
  }
})

const pieOption = computed(() => {
  const c = colors.value
  return {
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { color: c.text2 } },
    series: [
      {
        name: '占比',
        type: 'pie',
        radius: ['54%', '74%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: c.surface, borderWidth: 2 },
        label: { color: c.text2, fontSize: 11 },
        data: DEPT_STATS.map((d) => ({ value: d.percent, name: d.name }))
      }
    ]
  }
})

const ranking = DEPT_STATS.map((d) => ({
  name: d.name,
  type: '部门',
  value: d.people,
  percent: d.percent * 2 + 24,
  trend: d.trend
}))

function onRefresh() {
  ElMessage.success('已刷新（占位交互）')
}

function onExport() {
  ElMessage.success('已导出（占位交互）')
}

function onMore() {
  ElMessage.info('查看全部：可跳转到员工台账页')
}
</script>

<style scoped>
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin: 12px 0;
}
.chart-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 12px; margin-bottom: 12px; }

.rank-bar { display: flex; align-items: center; gap: 10px; }
.rank-bar :deep(.el-progress) { flex: 1; }
.rank-num { width: 40px; text-align: right; font-size: calc(11.5px * var(--ui-font-scale)); color: var(--retire-text-3); }
.up { color: var(--el-color-danger); }
.down { color: var(--el-color-success); }

@media (max-width: 1100px) {
  .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .chart-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>
