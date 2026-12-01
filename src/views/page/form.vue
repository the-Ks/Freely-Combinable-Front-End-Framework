<template>
  <div class="page page-fill">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          入职登记
          <el-tag size="small" effect="plain">员工信息</el-tag>
        </h2>
        <p class="page-desc">新员工入职信息登记表，填写完成后提交人力资源部审核，自动进入员工台账。</p>
      </div>
      <div class="page-actions">
        <el-button size="small" @click="onReset">重置</el-button>
        <el-button v-permission="PERM.FORM_DRAFT" size="small" type="primary" plain @click="onSubmit">保存草稿</el-button>
      </div>
    </header>

    <skeleton-page v-if="loading" />
    <template v-else>
    <div class="form-layout fill-main">
      <div class="form-main">
        <el-form ref="formRef" :model="form" :rules="rules" label-width="96px" label-position="right">
          <!-- 基本信息 -->
          <section class="panel">
            <div class="panel-head">
              <div class="panel-title">个人信息 <span class="panel-sub">带 * 为必填项</span></div>
            </div>
            <div class="panel-body">
              <el-row :gutter="16">
                <el-col :xs="24" :md="12">
                  <el-form-item label="姓名" prop="name">
                    <el-input v-model="form.name" placeholder="请输入员工姓名" maxlength="30" show-word-limit />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :md="12">
                  <el-form-item label="工号">
                    <el-input v-model="form.code" disabled placeholder="系统自动生成" />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :md="12">
                  <el-form-item label="所属部门" prop="type">
                    <el-select v-model="form.type" placeholder="请选择所属部门" style="width: 100%">
                      <el-option v-for="d in DEPARTMENTS" :key="d" :label="d" :value="d" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :md="12">
                  <el-form-item label="岗位" prop="category">
                    <el-select v-model="form.category" placeholder="请选择岗位" style="width: 100%">
                      <el-option v-for="pos in POSITIONS" :key="pos" :label="pos" :value="pos" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :md="12">
                  <el-form-item label="入职日期" prop="date">
                    <el-date-picker
                      v-model="form.date"
                      type="date"
                      value-format="YYYY-MM-DD"
                      placeholder="请选择日期"
                      style="width: 100%"
                    />
                  </el-form-item>
                </el-col>
                <el-col :xs="24" :md="12">
                  <el-form-item label="直属主管" prop="owner">
                    <el-select v-model="form.owner" placeholder="请选择直属主管" style="width: 100%">
                      <el-option v-for="o in OWNERS" :key="o" :label="o" :value="o" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="紧急程度" prop="priority">
                    <el-radio-group v-model="form.priority">
                      <el-radio-button value="高">高</el-radio-button>
                      <el-radio-button value="中">中</el-radio-button>
                      <el-radio-button value="低">低</el-radio-button>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="员工标签">
                    <el-checkbox-group v-model="form.tags">
                      <el-checkbox v-for="t in TAGS" :key="t" :value="t" :label="t" />
                    </el-checkbox-group>
                  </el-form-item>
                </el-col>
              </el-row>
            </div>
          </section>

          <!-- 选项配置 -->
          <section class="panel">
            <div class="panel-head">
              <div class="panel-title">入职配置 <span class="panel-sub">开关与滑块同样跟随主题</span></div>
            </div>
            <div class="panel-body">
              <div v-for="opt in switches" :key="opt.key" class="switch-item">
                <div class="switch-text">
                  <div class="switch-name">{{ opt.name }}</div>
                  <div class="switch-desc">{{ opt.desc }}</div>
                </div>
                <el-switch v-model="form[opt.key]" />
              </div>

              <div class="slider-line">
                <span class="slider-name">试用期天数占比</span>
                <el-slider v-model="form.threshold" :min="0" :max="100" :step="5" show-stops />
                <span class="slider-value">{{ form.threshold }}%</span>
              </div>
            </div>
          </section>

          <!-- 附件与说明 -->
          <section class="panel">
            <div class="panel-head">
              <div class="panel-title">证件附件与备注</div>
            </div>
            <div class="panel-body">
              <el-form-item label="附件">
                <el-upload
                  action="#"
                  multiple
                  :auto-upload="false"
                  :show-file-list="false"
                  :on-change="onFileChange"
                  class="upload-inline"
                >
                  <div class="ph-img upload-box">
                    <el-icon><UploadFilled /></el-icon>
                    <span>点击选择文件，或拖拽到这里</span>
                  </div>
                </el-upload>
                <div v-if="files.length" class="file-list">
                  <div v-for="(f, i) in files" :key="f.uid" class="file-row">
                    <el-icon><Document /></el-icon>
                    <span class="file-name">{{ f.name }}</span>
                    <span class="muted">{{ f.size }}</span>
                    <el-button v-permission="PERM.FORM_REMOVE" link type="danger" @click="files.splice(i, 1)">移除</el-button>
                  </div>
                </div>
              </el-form-item>
              <el-form-item label="备注">
                <el-input
                  v-model="form.remark"
                  type="textarea"
                  :rows="4"
                  maxlength="300"
                  show-word-limit
                  placeholder="可填写紧急联系人、既往经历等补充信息"
                />
              </el-form-item>
            </div>
          </section>
        </el-form>
      </div>

      <!-- 侧栏说明 -->
      <aside class="form-aside">
        <section class="panel">
          <div class="panel-head"><div class="panel-title">填写提示</div></div>
          <div class="panel-body">
            <ol class="tip-list">
              <li>姓名、部门、岗位、入职日期与直属主管为必填项。</li>
              <li>工号由系统按规则自动生成，这里只做只读展示。</li>
              <li>身份证、学历证等附件仅做演示，不会真正上传。</li>
            </ol>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div class="panel-title">完成度</div></div>
          <div class="panel-body">
            <el-progress :percentage="progress" :stroke-width="8" />
            <div class="muted progress-hint">已填 {{ filled }} / {{ total }} 项</div>
            <div class="mini-stat" style="margin-top: 12px">
              <div class="mini-stat-label">当前状态</div>
              <div class="mini-stat-value" style="font-size: calc(13px * var(--ui-font-scale))">草稿</div>
              <div class="mini-stat-extra">最后保存：2026-12-01 10:24</div>
            </div>
          </div>
        </section>
      </aside>
    </div>

    <!-- 底部操作条 -->
    <div class="sticky-bar">
      <span class="muted">提交后进入人力资源部审批流，可随时撤回修改。</span>
      <div class="bar-actions">
        <el-button @click="onReset">取消</el-button>
        <el-button v-permission="PERM.FORM_SUBMIT" type="primary" :loading="saving" @click="onSubmit">提交</el-button>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageForm' })
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useLoading } from '@/composables/useLoading'
import { sleep } from '@/api/pageData'
import { PERM } from '@/config/permissions'
import { DEPARTMENTS, POSITIONS, OWNERS } from '@/config/demoData'
import SkeletonPage from '@/components/Skeleton/SkeletonPage.vue'

/** 首屏骨架占位 */
const loading = useLoading(true)
onMounted(async () => {
  await sleep(480)
  loading.value = false
})
import { Document, UploadFilled } from '@element-plus/icons-vue'

const TAGS = ['新入职', '试用期', '管培生', '外部招聘']

const formRef = ref()
const saving = ref(false)
const files = ref([])

const form = reactive({
  name: '',
  code: `HC-${String(1200).padStart(4, '0')}`,
  type: '',
  category: '',
  date: '',
  owner: '',
  priority: '中',
  tags: ['新入职'],
  notify: true,
  autoSave: false,
  publicView: true,
  threshold: 60,
  remark: ''
})

const switches = [
  { key: 'notify', name: '入职通知', desc: '提交后向直属主管发送站内通知' },
  { key: 'autoSave', name: '自动保存草稿', desc: '每 5 分钟保存一次，避免内容丢失' },
  { key: 'publicView', name: '对员工可见', desc: '关闭后仅 HR 与直属主管可查看' }
]

const rules = {
  name: [{ required: true, message: '请输入员工姓名', trigger: 'blur' }],
  type: [{ required: true, message: '请选择所属部门', trigger: 'change' }],
  category: [{ required: true, message: '请选择岗位', trigger: 'change' }],
  date: [{ required: true, message: '请选择入职日期', trigger: 'change' }],
  owner: [{ required: true, message: '请选择直属主管', trigger: 'change' }]
}

const filled = computed(() => {
  const fields = [form.name, form.type, form.category, form.date, form.owner]
  return fields.filter(Boolean).length
})
const total = 5
const progress = computed(() => Math.round((filled.value / total) * 100))

function onFileChange(uploadFile) {
  files.value.push({ uid: uploadFile.uid, name: uploadFile.name, size: (uploadFile.size / 1024).toFixed(1) + ' KB' })
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    ElMessage.warning('还有必填项未填写')
    return
  }
  saving.value = true
  setTimeout(() => {
    saving.value = false
    ElMessage.success('已提交（占位交互，未调用接口）')
  }, 600)
}

function onReset() {
  formRef.value && formRef.value.resetFields()
  files.value = []
  ElMessage.info('已重置表单')
}
</script>

<style scoped>
.form-layout { display: grid; grid-template-columns: minmax(0, 1fr) 262px; gap: 12px; align-items: start; }
.form-main { min-width: 0; }
.form-aside { min-width: 0; }

.switch-item {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 9px 2px;
  border-bottom: 1px dashed var(--retire-border);
}
.switch-item:last-of-type { border-bottom: 0; }
.switch-name { font-size: calc(13px * var(--ui-font-scale)); color: var(--retire-text-1); }
.switch-desc { margin-top: 3px; font-size: calc(11px * var(--ui-font-scale)); color: var(--retire-text-3); }

.slider-line { display: flex; align-items: center; gap: 14px; margin-top: 14px; }
.slider-name { flex-shrink: 0; font-size: calc(12.5px * var(--ui-font-scale)); color: var(--retire-text-2); }
.slider-line :deep(.el-slider) { flex: 1; }
.slider-value { width: 42px; text-align: right; font-size: calc(12px * var(--ui-font-scale)); color: var(--retire-text-3); }

.upload-inline { width: 100%; }
.upload-inline :deep(.el-upload) { width: 100%; }
.upload-box {
  width: 100%; height: 92px;
  flex-direction: column; gap: 6px;
  cursor: pointer;
  transition: border-color .18s var(--retire-ease), color .18s var(--retire-ease);
}
.upload-box:hover { border-color: var(--retire-primary); color: var(--retire-primary); }
.upload-box .el-icon { font-size: 22px; }

.file-list { margin-top: 10px; width: 100%; }
.file-row {
  display: flex; align-items: center; gap: 8px;
  padding: 6px 10px; margin-bottom: 6px;
  border: 1px solid var(--retire-border);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  font-size: calc(12px * var(--ui-font-scale));
}
.file-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--retire-text-1); }

.tip-list { margin: 0; padding-left: 18px; }
.tip-list li { margin-bottom: 8px; font-size: calc(12px * var(--ui-font-scale)); line-height: 1.65; color: var(--retire-text-2); }
.tip-list li:last-child { margin-bottom: 0; }
.progress-hint { margin-top: 8px; }

.bar-actions { display: flex; align-items: center; gap: 8px; }

@media (max-width: 1100px) {
  .form-layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
