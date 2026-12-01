<template>
  <div class="page page-fill">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          公告编辑
          <el-tag size="small" effect="plain">内容创作</el-tag>
        </h2>
        <p class="page-desc">撰写公司通知或制度文档，编辑区可直接输入，格式按钮即时生效，发布后同步至通知公告栏。</p>
      </div>
      <div class="page-actions">
        <el-tag v-if="saved" size="small" type="success" effect="plain">已自动保存</el-tag>
        <el-button size="small" @click="onPreview"><el-icon><View /></el-icon>预览</el-button>
      </div>
    </header>

    <skeleton-page v-if="loading" />
    <template v-else>
    <div class="editor-layout fill-main">
      <div class="editor-main">
        <section class="panel">
          <!-- 工具栏 -->
          <div class="toolbar" @mousedown.prevent>
            <button type="button" title="撤销" @click="cmd('undo')">↶</button>
            <button type="button" title="重做" @click="cmd('redo')">↷</button>
            <span class="tb-sep"></span>
            <button type="button" title="大标题" @click="block('h2')">H2</button>
            <button type="button" title="小标题" @click="block('h3')">H3</button>
            <button type="button" title="正文" @click="block('p')">正文</button>
            <span class="tb-sep"></span>
            <button type="button" title="加粗" class="tb-b" @click="cmd('bold')">B</button>
            <button type="button" title="斜体" class="tb-i" @click="cmd('italic')">I</button>
            <button type="button" title="下划线" class="tb-u" @click="cmd('underline')">U</button>
            <span class="tb-sep"></span>
            <button type="button" title="无序列表" @click="cmd('insertUnorderedList')">• 列表</button>
            <button type="button" title="有序列表" @click="cmd('insertOrderedList')">1. 列表</button>
            <button type="button" title="引用" @click="block('blockquote')">引用</button>
            <span class="tb-sep"></span>
            <button type="button" title="左对齐" @click="cmd('justifyLeft')">左</button>
            <button type="button" title="居中" @click="cmd('justifyCenter')">中</button>
            <button type="button" title="右对齐" @click="cmd('justifyRight')">右</button>
            <span class="tb-sep"></span>
            <button type="button" title="插入链接" @click="onLink">链接</button>
            <button type="button" title="清除格式" @click="cmd('removeFormat')">清除</button>
          </div>

          <!-- 正文 -->
          <div
            ref="editorRef"
            class="editor-body"
            contenteditable="true"
            spellcheck="false"
            @input="onInput"
          >
            <h2>关于 2026 年冬季作息时间调整的通知</h2>
            <p>
              各部门、全体员工：根据公司运营安排，自 12 月 1 日起对冬季作息时间进行调整，
              请各部门及时通知到每位员工，并据此安排考勤与会议。
            </p>
            <h3>一、作息时间调整</h3>
            <p>工作时间由 9:00—18:00 调整为 9:00—17:30，午休时间 12:00—13:00 保持不变。</p>
            <ul>
              <li>考勤打卡时间同步调整为 8:45—9:00</li>
              <li>弹性工作制员工仍按原协议执行</li>
              <li>客服与运维值班表由各部门另行报备</li>
            </ul>
            <h3>二、注意事项</h3>
            <p>请各部门在 11 月 28 日前完成内部通知，并将执行情况反馈至行政部。</p>
            <blockquote>本通知自发布之日起生效，原有规定与本通知不一致的，以本通知为准。</blockquote>
            <p>如有疑问，请联系行政部 王建国（分机 8021）。</p>
          </div>

          <div class="editor-foot">
            <span class="muted">字数 {{ wordCount }} · 段落 {{ blockCount }}</span>
            <span class="muted">最近保存 2026-12-01 10:24</span>
          </div>
        </section>
      </div>

      <!-- 右侧发布设置 -->
      <aside class="editor-aside">
        <section class="panel">
          <div class="panel-head"><div class="panel-title">发布设置</div></div>
          <div class="panel-body">
            <div class="field">
              <div class="field-label">封面图</div>
              <div class="ph-img cover"><span>公告封面图</span></div>
            </div>
            <div class="field">
              <div class="field-label">分类</div>
              <el-select v-model="meta.category" size="small" style="width: 100%">
                <el-option label="公司公告" value="公司公告" />
                <el-option label="制度更新" value="制度更新" />
                <el-option label="人事通知" value="人事通知" />
                <el-option label="行政事务" value="行政事务" />
              </el-select>
            </div>
            <div class="field">
              <div class="field-label">标签</div>
              <el-select v-model="meta.tags" size="small" multiple collapse-tags style="width: 100%" placeholder="可多选">
                <el-option label="全员" value="全员" />
                <el-option label="冬季作息" value="冬季作息" />
                <el-option label="考勤" value="考勤" />
              </el-select>
            </div>
            <div class="field">
              <div class="field-label">摘要</div>
              <el-input v-model="meta.summary" type="textarea" :rows="3" maxlength="120" show-word-limit placeholder="选填，用于公告列表展示" />
            </div>
            <div class="field">
              <div class="field-label">可见范围</div>
              <el-radio-group v-model="meta.scope" size="small">
                <el-radio-button value="全部">全部</el-radio-button>
                <el-radio-button value="部门">部门</el-radio-button>
                <el-radio-button value="仅自己">仅自己</el-radio-button>
              </el-radio-group>
            </div>
            <div class="field switch-field">
              <span class="field-label" style="margin: 0">定时发布</span>
              <el-switch v-model="meta.scheduled" size="small" />
            </div>
            <el-date-picker
              v-if="meta.scheduled"
              v-model="meta.publishAt"
              type="datetime"
              size="small"
              placeholder="选择发布时间"
              style="width: 100%"
            />
          </div>
        </section>
      </aside>
    </div>

    <div class="sticky-bar">
      <span class="muted">发布后同步至通知公告栏，可随时撤回；草稿保留在「我的内容」。</span>
      <div class="bar-actions">
        <el-button v-permission="PERM.EDITOR_DRAFT" @click="onDraft">存草稿</el-button>
        <el-button v-permission="PERM.EDITOR_PUBLISH" type="primary" @click="onPublish">发布</el-button>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageEditor' })
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useLoading } from '@/composables/useLoading'
import { sleep } from '@/api/pageData'
import { PERM } from '@/config/permissions'
import SkeletonPage from '@/components/Skeleton/SkeletonPage.vue'

/** 首屏骨架占位 */
const loading = useLoading(true)
import { ElMessage } from 'element-plus'
import { View } from '@element-plus/icons-vue'

const editorRef = ref()
const saved = ref(true)
const wordCount = ref(0)
const blockCount = ref(0)
let saveTimer = 0

const meta = reactive({
  category: '公司公告',
  tags: ['全员'],
  summary: '',
  scope: '全部',
  scheduled: false,
  publishAt: ''
})

const plain = computed(() => (editorRef.value ? editorRef.value.innerText : ''))

function refreshCount() {
  const text = editorRef.value ? editorRef.value.innerText.replace(/\s+/g, '') : ''
  wordCount.value = text.length
  blockCount.value = text ? text.split(/\n+/).filter(Boolean).length : 0
}

function onInput() {
  saved.value = false
  refreshCount()
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    saved.value = true
  }, 900)
}

function cmd(name, value = null) {
  editorRef.value && editorRef.value.focus()
  document.execCommand(name, false, value)
  onInput()
}

function block(tag) {
  cmd('formatBlock', `<${tag}>`)
}

function onLink() {
  const url = window.prompt('输入链接地址', 'https://nei.huachen-tech.com')
  if (url) cmd('createLink', url)
}

function onPreview() {
  ElMessage.info(`预览：当前约 ${plain.value.length} 个字符`)
}

function onDraft() {
  ElMessage.success('已存草稿（占位交互）')
}

function onPublish() {
  ElMessage.success('已发布（占位交互，未调用接口）')
}

onMounted(refreshCount)
onMounted(async () => {
  await sleep(480)
  loading.value = false
})
onBeforeUnmount(() => window.clearTimeout(saveTimer))
</script>

<style scoped>
.editor-layout { display: grid; grid-template-columns: minmax(0, 1fr) 268px; gap: 12px; align-items: start; }
.editor-aside { min-width: 0; }

.toolbar {
  display: flex; align-items: center; gap: 2px; flex-wrap: wrap;
  padding: 8px 10px;
  border-bottom: 1px solid var(--retire-border);
  background: var(--retire-surface-2);
  border-radius: calc(var(--retire-panel-radius) * var(--ui-radius-scale)) calc(var(--retire-panel-radius) * var(--ui-radius-scale)) 0 0;
}
.toolbar button {
  min-width: 28px; height: 26px; padding: 0 7px;
  border: 1px solid transparent; border-radius: 5px;
  background: transparent;
  color: var(--retire-text-2);
  font-size: calc(12px * var(--ui-font-scale));
  cursor: pointer;
  transition: background-color .16s, color .16s, border-color .16s;
}
.toolbar button:hover { background: var(--retire-surface); border-color: var(--retire-border); color: var(--retire-primary-dark); }
.tb-b { font-weight: 700; }
.tb-i { font-style: italic; }
.tb-u { text-decoration: underline; }
.tb-sep { width: 1px; height: 16px; margin: 0 4px; background: var(--retire-border); }

.editor-body {
  min-height: 420px;
  padding: 20px 22px 26px;
  outline: none;
  font-size: calc(13.5px * var(--ui-font-scale));
  line-height: 1.85;
  color: var(--retire-text-1);
}
.editor-body:focus { box-shadow: inset 0 0 0 1px rgb(var(--retire-glow-rgb) / .22); }
.editor-body :deep(h2) { margin: 4px 0 12px; font-family: var(--retire-font-title); font-size: calc(20px * var(--ui-font-scale)); }
.editor-body :deep(h3) { margin: 20px 0 8px; font-size: calc(15px * var(--ui-font-scale)); }
.editor-body :deep(p) { margin: 0 0 12px; color: var(--retire-text-2); }
.editor-body :deep(ul) { margin: 0 0 12px; padding-left: 20px; color: var(--retire-text-2); }
.editor-body :deep(blockquote) {
  margin: 14px 0; padding: 10px 14px;
  border-left: 3px solid var(--retire-primary);
  background: var(--retire-surface-2);
  border-radius: 0 6px 6px 0;
  color: var(--retire-text-2);
}

.editor-foot {
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px; padding: 9px 14px;
  border-top: 1px solid var(--retire-border);
  background: var(--retire-surface-2);
}

.field { margin-bottom: 14px; }
.field:last-child { margin-bottom: 0; }
.field-label { margin-bottom: 6px; font-size: calc(11.5px * var(--ui-font-scale)); color: var(--retire-text-3); }
.cover { width: 100%; aspect-ratio: 16 / 9; }
.switch-field { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }

.bar-actions { display: flex; gap: 8px; }

@media (max-width: 1100px) {
  .editor-layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
