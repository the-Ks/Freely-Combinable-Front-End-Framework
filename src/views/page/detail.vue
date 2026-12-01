<template>
  <div class="page">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          员工档案
          <el-tag size="small" effect="plain">员工信息</el-tag>
          <el-tag size="small" type="success">在职</el-tag>
        </h2>
        <p class="page-desc">查看员工完整档案、任职经历与证件附件，所有变更留痕可追溯。</p>
      </div>
      <div class="page-actions">
        <el-button v-permission="PERM.DETAIL_EDIT" size="small" @click="onEdit"><el-icon><EditPen /></el-icon>编辑</el-button>
        <el-button v-permission="PERM.DETAIL_COPY" size="small" type="primary" plain @click="onCopy">复制新建</el-button>
        <el-dropdown @command="onCommand">
          <el-button size="small">
            更多<el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="export">导出详情</el-dropdown-item>
              <el-dropdown-item command="archive">归档</el-dropdown-item>
              <el-dropdown-item command="delete" divided>删除</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </header>

    <!-- 首屏骨架：概要/描述/页签整体占位 -->
    <skeleton-detail v-if="loading" />
    <template v-else>
    <!-- 概要 -->
    <section class="panel summary">
      <div class="summary-main">
        <div class="summary-logo">张</div>
        <div class="summary-text">
          <div class="summary-title">张明远</div>
          <div class="summary-meta">
            <span>{{ code }}</span>
            <span class="dot-sep"></span>
            <span>技术部 · 前端工程师</span>
            <span class="dot-sep"></span>
            <span>直属主管：刘晓芸</span>
          </div>
          <div class="summary-tags">
            <el-tag size="small" effect="plain">核心员工</el-tag>
            <el-tag size="small" effect="plain" type="info">2023 年入职</el-tag>
            <el-tag size="small" effect="plain" type="warning">试用期已过</el-tag>
          </div>
        </div>
      </div>
      <div class="summary-stats">
        <div class="mini-stat">
          <div class="mini-stat-label">年度考勤</div>
          <div class="mini-stat-value">98%</div>
          <el-progress :percentage="98" :show-text="false" :stroke-width="5" style="margin-top: 6px" />
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">关联审批</div>
          <div class="mini-stat-value">12</div>
          <div class="mini-stat-extra">本周新增 3 条</div>
        </div>
        <div class="mini-stat">
          <div class="mini-stat-label">证件附件</div>
          <div class="mini-stat-value">4</div>
          <div class="mini-stat-extra">共 1.8 MB</div>
        </div>
      </div>
    </section>

    <!-- 描述列表 -->
    <section class="panel">
      <div class="panel-head">
        <div class="panel-title">基本信息 <span class="panel-sub">字段顺序与入职登记一致</span></div>
        <el-button v-permission="PERM.DETAIL_EDIT" link type="primary" @click="onEdit">修改</el-button>
      </div>
      <div class="panel-body">
        <el-descriptions :column="3" border size="small">
          <el-descriptions-item label="工号">{{ code }}</el-descriptions-item>
          <el-descriptions-item label="姓名">张明远</el-descriptions-item>
          <el-descriptions-item label="所属部门">技术部</el-descriptions-item>
          <el-descriptions-item label="岗位">前端工程师</el-descriptions-item>
          <el-descriptions-item label="直属主管">刘晓芸</el-descriptions-item>
          <el-descriptions-item label="入职日期">2023-04-12</el-descriptions-item>
          <el-descriptions-item label="优先级">高</el-descriptions-item>
          <el-descriptions-item label="建档时间">2023-04-12 09:24</el-descriptions-item>
          <el-descriptions-item label="更新时间">2026-11-28 16:40</el-descriptions-item>
          <el-descriptions-item label="说明" :span="3">
            2023 年 4 月通过校园招聘入职技术部，负责内部信息管理平台前端开发；2024 年参与 workforce 模块重构，绩效评定连续四个季度为 A。
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </section>

    <!-- 页签 -->
    <section class="panel">
      <div class="panel-body">
        <el-tabs v-model="tab">
          <el-tab-pane label="概览" name="overview">
            <div class="overview">
              <div class="overview-text">
                <h4>任职经历</h4>
                <p>
                  2023.04 — 至今 技术部 · 前端工程师
                  负责企业内部信息管理平台的前端架构与通用组件建设，主导主题引擎、动态路由与权限指令三套基础能力的落地，支撑 9 个业务模块快速交付。
                </p>
                <h4>工作表现</h4>
                <p>
                  年度绩效 A，代码评审通过率 96%；作为前端技术小组负责人，组织内部技术分享 12 场，牵头编写《前端开发规范》并推动落地。
                </p>
                <ul>
                  <li>2024 年度绩效评级：A（优秀）</li>
                  <li>已完成信息安全与数据合规培训</li>
                  <li>具备平台前端负责人后备资格</li>
                </ul>
              </div>
              <div class="overview-side">
                <div class="kv-item">
                  <div class="kv-label">所属分组</div>
                  <div class="kv-value">技术部 / 前端小组</div>
                </div>
                <div class="kv-item">
                  <div class="kv-label">档案可见范围</div>
                  <div class="kv-value">HR / 直属主管 / 本人</div>
                </div>
                <div class="kv-item">
                  <div class="kv-label">最近操作人</div>
                  <div class="kv-value">李思雨</div>
                </div>
                <div class="kv-item">
                  <div class="kv-label">数据来源</div>
                  <div class="kv-value">入职登记 / HR 同步</div>
                </div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="操作记录" name="logs">
            <el-timeline class="timeline">
              <el-timeline-item v-for="log in logs" :key="log.time" :timestamp="log.time" placement="top" :type="log.type">
                <div class="log-title">{{ log.title }}</div>
                <div class="log-desc">{{ log.desc }}</div>
              </el-timeline-item>
            </el-timeline>
          </el-tab-pane>

          <el-tab-pane label="附件" name="files">
            <el-table :data="files" size="small" border>
              <el-table-column prop="name" label="文件名" min-width="200" />
              <el-table-column prop="type" label="类型" width="120" />
              <el-table-column prop="size" label="大小" width="110" />
              <el-table-column prop="time" label="上传时间" width="160" />
              <el-table-column label="操作" width="110">
                <template #default>
                  <el-button v-permission="PERM.DETAIL_DOWNLOAD" link type="primary">下载</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>

          <el-tab-pane label="关联记录" name="related">
            <div class="related">
              <div v-for="n in 4" :key="n" class="related-card">
                <div class="ph-img related-img">图{{ n }}</div>
                <div class="related-title">{{ ['转正申请', '调岗审批', '培训报名', '年度考核'][n - 1] }}</div>
                <div class="muted">{{ ['已完成', '审批中', '已报名', '进行中'][n - 1] }} · 2026-11-2{{ n }}</div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </section>
    </template>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageDetail' })
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown, EditPen } from '@element-plus/icons-vue'
import { useLoading } from '@/composables/useLoading'
import { sleep } from '@/api/pageData'
import { PERM } from '@/config/permissions'
import SkeletonDetail from '@/components/Skeleton/SkeletonDetail.vue'

const route = useRoute()
const code = computed(() => route.query.id || 'HC-1024')

/** 首屏骨架：模拟取数延迟，就绪后展示概要/描述/页签 */
const loading = useLoading(true)
onMounted(async () => {
  await sleep(520)
  loading.value = false
})
const tab = ref('overview')

const logs = [
  { time: '2026-11-28 16:40', title: '李思雨 更新了档案', desc: '年度绩效由「A-」调整为「A」', type: 'success' },
  { time: '2026-11-26 10:12', title: '张明远 上传了证件', desc: '学历证明.pdf、职业资格.docx', type: 'primary' },
  { time: '2026-11-20 09:05', title: '刘晓芸 修改了岗位信息', desc: '由「前端开发工程师」调整为「高级前端工程师」', type: 'warning' },
  { time: '2023-04-12 09:24', title: '人事专员 创建了档案', desc: '来源：入职登记自动同步', type: 'info' }
]

const files = [
  { name: '身份证扫描件.pdf', type: 'PDF', size: '820 KB', time: '2026-11-26 10:12' },
  { name: '学历证明.docx', type: 'Word', size: '1.0 MB', time: '2026-11-26 10:14' },
  { name: '绩效考核表.xlsx', type: 'Excel', size: '36 KB', time: '2026-11-18 14:02' }
]

function onEdit() {
  ElMessage.info('编辑入口：可跳转到入职登记页修改')
}

function onCopy() {
  ElMessage.success('已复制并新建一条（占位交互）')
}

function onCommand(cmd) {
  if (cmd === 'delete') {
    ElMessageBox.confirm('确定删除这条记录吗？', '删除确认', { type: 'warning' })
      .then(() => ElMessage.success('已删除（占位交互）'))
      .catch(() => {})
    return
  }
  ElMessage.success(cmd === 'export' ? '已导出（占位交互）' : '已归档（占位交互）')
}
</script>

<style scoped>
.summary {
  display: flex; align-items: center; justify-content: space-between;
  gap: 18px; flex-wrap: wrap;
  padding: 16px;
  margin-bottom: 12px;
}
.summary-main { display: flex; align-items: center; gap: 14px; min-width: 0; }
.summary-logo {
  width: 56px; height: 56px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  border: 1px dashed var(--retire-border-strong);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface-2);
  color: var(--retire-text-3);
  font-size: calc(11px * var(--ui-font-scale));
}
.summary-text { min-width: 0; }
.summary-title {
  font-family: var(--retire-font-title);
  font-size: calc(17px * var(--ui-font-scale));
  font-weight: 700; color: var(--retire-text-1);
}
.summary-meta {
  margin-top: 5px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  font-size: calc(11.5px * var(--ui-font-scale)); color: var(--retire-text-3);
}
.dot-sep { width: 3px; height: 3px; border-radius: 50%; background: var(--retire-text-3); opacity: .6; }
.summary-tags { margin-top: 8px; display: flex; gap: 6px; flex-wrap: wrap; }
.summary-stats { display: flex; gap: 10px; flex-wrap: wrap; }
.summary-stats .mini-stat { min-width: 128px; }

.overview { display: grid; grid-template-columns: minmax(0, 1fr) 240px; gap: 24px; }
.overview-text h4 { margin: 0 0 6px; font-size: calc(13.5px * var(--ui-font-scale)); color: var(--retire-text-1); }
.overview-text p { margin: 0 0 14px; font-size: calc(13px * var(--ui-font-scale)); line-height: 1.8; color: var(--retire-text-2); }
.overview-text ul { margin: 0; padding-left: 18px; }
.overview-text li { margin-bottom: 6px; font-size: calc(13px * var(--ui-font-scale)); line-height: 1.7; color: var(--retire-text-2); }
.overview-side { display: grid; gap: 14px; align-content: start; padding-left: 20px; border-left: 1px dashed var(--retire-border); }

.timeline { padding-left: 2px; }
.log-title { font-size: calc(13px * var(--ui-font-scale)); color: var(--retire-text-1); }
.log-desc { margin-top: 4px; font-size: calc(11.5px * var(--ui-font-scale)); color: var(--retire-text-3); }

.related { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.related-card {
  padding: 10px;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface);
}
.related-img { height: 76px; margin-bottom: 8px; font-size: calc(11px * var(--ui-font-scale)); }
.related-title { font-size: calc(12.5px * var(--ui-font-scale)); color: var(--retire-text-1); margin-bottom: 3px; }

@media (max-width: 900px) {
  .overview { grid-template-columns: minmax(0, 1fr); }
  .overview-side { padding-left: 0; border-left: 0; padding-top: 12px; border-top: 1px dashed var(--retire-border); }
  .related { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
