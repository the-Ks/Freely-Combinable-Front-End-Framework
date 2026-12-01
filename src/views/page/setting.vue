<template>
  <div class="page page-fill">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          系统设置
          <el-tag size="small" effect="plain">平台配置</el-tag>
        </h2>
        <p class="page-desc">维护K科技信息管理平台的基础参数、功能开关、列表偏好与通知渠道。</p>
      </div>
      <div class="page-actions">
        <el-button size="small" @click="onReset">恢复默认</el-button>
      </div>
    </header>

    <skeleton-page v-if="loading" />
    <template v-else>
    <div class="settings-layout fill-main">
      <!-- 左侧分组 -->
      <aside class="panel settings-nav">
        <button
          v-for="g in groups"
          :key="g.id"
          type="button"
          class="nav-item"
          :class="{ active: active === g.id }"
          @click="active = g.id"
        >
          <el-icon><component :is="g.icon" /></el-icon>
          <span>{{ g.name }}</span>
        </button>
        <div class="nav-tip muted">修改后点击底部「保存」生效。</div>
        <div class="nav-foot muted">
          <div>版本 v1.0.0</div>
          <div>更新于 2026-12-01</div>
        </div>
      </aside>

      <!-- 右侧内容 -->
      <section class="panel settings-main">
        <div class="panel-head">
          <div class="panel-title">{{ current.name }} <span class="panel-sub">{{ current.desc }}</span></div>
        </div>

        <div class="panel-body">
          <!-- 基本设置 -->
          <template v-if="active === 'basic'">
            <el-form label-width="96px" label-position="right" class="setting-form">
              <el-form-item label="系统名称">
                <el-input v-model="form.name" placeholder="请输入系统名称" style="max-width: 360px" />
              </el-form-item>
              <el-form-item label="组织模式">
                <el-select v-model="form.type" style="max-width: 360px">
                  <el-option label="单公司" value="单公司" />
                  <el-option label="集团多公司" value="集团多公司" />
                  <el-option label="事业部制" value="事业部制" />
                </el-select>
              </el-form-item>
              <el-form-item label="展示方式">
                <el-radio-group v-model="form.display">
                  <el-radio-button value="列表">列表</el-radio-button>
                  <el-radio-button value="卡片">卡片</el-radio-button>
                  <el-radio-button value="紧凑">紧凑</el-radio-button>
                </el-radio-group>
              </el-form-item>
              <el-form-item label="系统管理员">
                <el-select v-model="form.owner" style="max-width: 360px">
                  <el-option v-for="o in OWNERS" :key="o" :label="o" :value="o" />
                </el-select>
              </el-form-item>
              <el-form-item label="默认首页">
                <el-select v-model="form.home" style="max-width: 360px">
                  <el-option label="工作台" value="/dashboard" />
                  <el-option label="员工台账" value="/nav1/list" />
                  <el-option label="人力数据" value="/nav2/analysis" />
                </el-select>
              </el-form-item>
              <el-form-item label="语言 / 时区">
                <el-select v-model="form.lang" style="width: 150px">
                  <el-option label="简体中文" value="zh-CN" />
                  <el-option label="English" value="en-US" />
                </el-select>
                <el-select v-model="form.tz" style="width: 176px; margin-left: 8px">
                  <el-option label="(UTC+08:00) 北京" value="Asia/Shanghai" />
                  <el-option label="(UTC+00:00) 伦敦" value="Europe/London" />
                </el-select>
              </el-form-item>
              <el-form-item label="描述">
                <el-input v-model="form.desc" type="textarea" :rows="3" maxlength="200" show-word-limit style="max-width: 480px" />
              </el-form-item>
            </el-form>
          </template>

          <!-- 功能开关 -->
          <template v-else-if="active === 'option1'">
            <div v-for="item in optionSwitches" :key="item.key" class="setting-row">
              <div>
                <div class="row-name">{{ item.name }}</div>
                <div class="row-desc">{{ item.desc }}</div>
              </div>
              <el-switch v-model="form[item.key]" />
            </div>
          </template>

          <!-- 列表偏好 -->
          <template v-else-if="active === 'option2'">
            <div class="setting-row">
              <div>
                <div class="row-name">台账可见字段</div>
                <div class="row-desc">控制员工台账列表展示的字段，可多选</div>
              </div>
            </div>
            <el-checkbox-group v-model="form.fields" class="check-group">
              <el-checkbox v-for="f in FIELD_OPTIONS" :key="f" :label="f" :value="f" />
            </el-checkbox-group>

            <div class="setting-row" style="margin-top: 18px">
              <div>
                <div class="row-name">每页条数</div>
                <div class="row-desc">默认分页大小，范围 5 ~ 50</div>
              </div>
              <el-input-number v-model="form.pageSize" :min="5" :max="50" :step="5" size="small" />
            </div>
            <div class="setting-row">
              <div>
                <div class="row-name">考勤提醒阈值</div>
                <div class="row-desc">出勤率低于阈值时在人力数据中标红</div>
              </div>
              <div class="threshold">
                <el-slider v-model="form.threshold" :min="0" :max="100" style="width: 220px" />
                <span class="muted">{{ form.threshold }}%</span>
              </div>
            </div>
          </template>

          <!-- 通知设置 -->
          <template v-else>
            <el-table :data="notifyRows" size="small" border>
              <el-table-column prop="name" label="通知类型" min-width="180" />
              <el-table-column prop="desc" label="说明" min-width="220" />
              <el-table-column label="站内" width="90" align="center">
                <template #default="{ row }">
                  <el-switch v-model="row.site" size="small" />
                </template>
              </el-table-column>
              <el-table-column label="邮件" width="90" align="center">
                <template #default="{ row }">
                  <el-switch v-model="row.mail" size="small" />
                </template>
              </el-table-column>
              <el-table-column label="短信" width="90" align="center">
                <template #default="{ row }">
                  <el-switch v-model="row.sms" size="small" />
                </template>
              </el-table-column>
            </el-table>
            <div class="muted" style="margin-top: 10px">演示环境不会真正发送通知。</div>
          </template>
        </div>
      </section>
    </div>

    <div class="sticky-bar">
      <span class="muted">所有设置保存在当前演示页，刷新后回到初始状态。</span>
      <div class="bar-actions">
        <el-button @click="onReset">取消</el-button>
        <el-button v-permission="PERM.SETTING_SAVE" type="primary" :loading="saving" @click="onSave">保存</el-button>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageSetting' })
import { computed, onMounted, reactive, ref } from 'vue'
import { useLoading } from '@/composables/useLoading'
import { sleep } from '@/api/pageData'
import { PERM } from '@/config/permissions'
import SkeletonPage from '@/components/Skeleton/SkeletonPage.vue'

/** 首屏骨架占位 */
const loading = useLoading(true)
onMounted(async () => {
  await sleep(480)
  loading.value = false
})
import { ElMessage } from 'element-plus'
import { Bell, Setting, SwitchButton, Tickets } from '@element-plus/icons-vue'

const groups = [
  { id: 'basic', name: '基本设置', desc: '系统名称与组织模式', icon: Setting },
  { id: 'option1', name: '功能开关', desc: '提醒与可见性', icon: SwitchButton },
  { id: 'option2', name: '列表偏好', desc: '字段与阈值', icon: Tickets },
  { id: 'notify', name: '通知设置', desc: '通知渠道矩阵', icon: Bell }
]

const FIELD_OPTIONS = ['工号', '姓名', '所属部门', '岗位', '在职状态']
const OWNERS = ['张明远', '李思雨', '王建国']

const active = ref('basic')
const saving = ref(false)
const current = computed(() => groups.find((g) => g.id === active.value) || groups[0])

const form = reactive({
  name: 'K科技企业内部信息管理平台',
  type: '单公司',
  display: '列表',
  desc: '面向K科技全员的内部信息平台，覆盖人事、行政、协同与数据报表等场景。',
  owner: '张明远',
  home: '/dashboard',
  lang: 'zh-CN',
  tz: 'Asia/Shanghai',
  notify: true,
  autoSave: true,
  publicView: false,
  fields: ['工号', '姓名'],
  pageSize: 20,
  threshold: 60
})

const optionSwitches = [
  { key: 'notify', name: '开启提醒', desc: '有新的待办时在顶栏显示角标' },
  { key: 'autoSave', name: '自动保存', desc: '离开页面前自动暂存未提交内容' },
  { key: 'publicView', name: '对全员可见', desc: '关闭后仅管理员与系统维护人可见' }
]

const notifyRows = reactive([
  { name: '待办提醒', desc: '有新任务分配给当前用户时', site: true, mail: true, sms: false },
  { name: '系统公告', desc: '平台发布重要公告时', site: true, mail: false, sms: false },
  { name: '审批结果', desc: '审批通过或驳回时', site: true, mail: true, sms: true }
])

function onSave() {
  saving.value = true
  setTimeout(() => {
    saving.value = false
    ElMessage.success('已保存（占位交互）')
  }, 500)
}

function onReset() {
  ElMessage.info('已恢复到初始值（占位交互）')
}
</script>

<style scoped>
.settings-layout { display: grid; grid-template-columns: 196px minmax(0, 1fr); gap: 12px; align-items: start; }

.settings-nav { padding: 8px; position: sticky; top: 0; }
.nav-item {
  width: 100%;
  display: flex; align-items: center; gap: 8px;
  padding: 9px 10px; margin-bottom: 4px;
  border: 1px solid transparent;
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: transparent;
  color: var(--retire-text-2);
  font-size: calc(12.5px * var(--ui-font-scale));
  cursor: pointer;
  text-align: left;
  transition: color .16s var(--retire-ease), background-color .16s var(--retire-ease), border-color .16s var(--retire-ease);
}
.nav-item:hover { background: var(--retire-surface-2); color: var(--retire-text-1); }
.nav-item.active {
  border-color: var(--retire-primary);
  background: var(--retire-primary-light);
  color: var(--retire-primary-dark);
  font-weight: 600;
}
.nav-tip { padding: 10px 10px 2px; line-height: 1.6; }
.nav-foot {
  margin-top: 8px; padding: 9px 10px 2px;
  border-top: 1px dashed var(--retire-border);
  line-height: 1.7;
}

.settings-main { min-height: 420px; }
.setting-form :deep(.el-form-item) { margin-bottom: 18px; }

.setting-row {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 11px 2px;
  border-bottom: 1px dashed var(--retire-border);
}
.setting-row:last-child { border-bottom: 0; }
.row-name { font-size: calc(13px * var(--ui-font-scale)); color: var(--retire-text-1); }
.row-desc { margin-top: 3px; font-size: calc(11px * var(--ui-font-scale)); color: var(--retire-text-3); }

.check-group { margin-top: 12px; display: flex; gap: 18px; flex-wrap: wrap; }
.threshold { display: flex; align-items: center; gap: 10px; }
.bar-actions { display: flex; gap: 8px; }

@media (max-width: 900px) {
  .settings-layout { grid-template-columns: minmax(0, 1fr); }
  .settings-nav { display: flex; flex-wrap: wrap; gap: 4px; }
  .nav-item { width: auto; }
  .nav-tip { display: none; }
}
</style>
