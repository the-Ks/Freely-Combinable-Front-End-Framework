<template>
  <div class="page">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          附件归档
          <el-tag size="small" effect="plain">文件管理</el-tag>
        </h2>
        <p class="page-desc">归档员工证件、合同与扫描件，支持拖拽批量上传与图片预览；进度为模拟值。</p>
      </div>
      <div class="page-actions">
        <el-button v-permission="PERM.UPLOAD_REMOVE" size="small" @click="onClear">清空队列</el-button>
        <el-button v-permission="PERM.UPLOAD_PICK" size="small" type="primary" plain @click="onPick">选择文件</el-button>
      </div>
    </header>

    <skeleton-page v-if="loading" />
    <template v-else>
    <div class="upload-layout">
      <div class="upload-main">
        <!-- 拖拽区 -->
        <section class="panel">
          <div class="panel-body">
            <el-upload
              ref="uploadRef"
              action="#"
              multiple
              drag
              :auto-upload="false"
              :show-file-list="false"
              :on-change="onFileChange"
              class="dropzone"
            >
              <div class="drop-inner">
                <el-icon class="drop-icon"><UploadFilled /></el-icon>
                <div class="drop-title">把文件拖到这里，或<em>点击选择</em></div>
                <div class="muted">支持 PDF / Word / Excel / 图片，单个文件不超过 20MB</div>
              </div>
            </el-upload>
          </div>
        </section>

        <!-- 队列 -->
        <section class="panel">
          <div class="panel-head">
            <div class="panel-title">上传队列 <span class="panel-sub">{{ doneCount }} / {{ queue.length }} 已完成</span></div>
            <el-button v-permission="PERM.UPLOAD_RETRY" link type="primary" @click="onRetryAll">全部重试</el-button>
          </div>
          <div class="panel-body is-flush">
            <el-table :data="queue" size="small" row-key="uid">
              <el-table-column prop="name" label="文件名" min-width="200" show-overflow-tooltip>
                <template #default="{ row }">
                  <span class="file-cell"><el-icon><Document /></el-icon>{{ row.name }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="size" label="大小" width="100" />
              <el-table-column label="进度" min-width="180">
                <template #default="{ row }">
                  <el-progress
                    :percentage="row.progress"
                    :stroke-width="6"
                    :status="row.status === 'error' ? 'exception' : row.status === 'done' ? 'success' : undefined"
                  />
                </template>
              </el-table-column>
              <el-table-column label="状态" width="100">
                <template #default="{ row }">
                  <el-tag size="small" :type="row.status === 'done' ? 'success' : row.status === 'error' ? 'danger' : 'warning'">
                    {{ statusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120">
                <template #default="{ row, $index }">
                  <el-button v-permission="PERM.UPLOAD_RETRY" link type="primary" @click="onRetry(row)">重试</el-button>
                  <el-button v-permission="PERM.UPLOAD_REMOVE" link type="danger" @click="queue.splice($index, 1)">移除</el-button>
                </template>
              </el-table-column>
              <template #empty>
                <div class="empty-hint">还没有文件，先在上面的区域选择或拖入文件。</div>
              </template>
            </el-table>
          </div>
        </section>
      </div>

      <!-- 侧栏 -->
      <aside class="upload-aside">
        <section class="panel">
          <div class="panel-head"><div class="panel-title">存储用量</div></div>
          <div class="panel-body">
            <el-progress type="dashboard" :percentage="42" :width="118" :stroke-width="9">
              <template #default="{ percentage }">
                <div class="usage-num">{{ percentage }}%</div>
                <div class="muted">已使用</div>
              </template>
            </el-progress>
            <div class="usage-row"><span>已用</span><span>4.2 GB</span></div>
            <div class="usage-row"><span>总量</span><span>10 GB</span></div>
            <div class="usage-row"><span>文件数</span><span>1,286</span></div>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><div class="panel-title">上传须知</div></div>
          <div class="panel-body">
            <ul class="tip-list">
              <li>单个文件不超过 20MB。</li>
              <li>图片建议 16:9，宽度不小于 1200px。</li>
              <li>演示环境不落盘，刷新后队列清空。</li>
            </ul>
          </div>
        </section>
      </aside>
    </div>

    <!-- 图片墙 -->
    <section class="panel">
      <div class="panel-head">
        <div class="panel-title">图片资料墙 <span class="panel-sub">员工活动 / 培训照片</span></div>
        <el-button link type="primary" @click="onSelectAll">批量管理</el-button>
      </div>
      <div class="panel-body">
        <div class="wall">
          <figure v-for="img in images" :key="img.name" class="wall-item">
            <div class="ph-img wall-img"><span>{{ img.name }}</span></div>
            <figcaption class="wall-cap">
              <span>{{ img.name }}.png</span>
              <span class="muted">{{ img.size }}</span>
            </figcaption>
            <div class="wall-tools">
              <el-button size="small" circle @click="onPreview(img)"><el-icon><View /></el-icon></el-button>
              <el-button v-permission="PERM.UPLOAD_REMOVE" size="small" circle type="danger" plain @click="onRemoveImg(img)"><el-icon><Delete /></el-icon></el-button>
            </div>
          </figure>
        </div>
      </div>
    </section>
    </template>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageUpload' })
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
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
import { Delete, Document, UploadFilled, View } from '@element-plus/icons-vue'

const uploadRef = ref()
const queue = ref([
  { uid: 1, name: '张明远-学历证明.pdf', size: '820 KB', progress: 100, status: 'done' },
  { uid: 2, name: '2026 秋季团建照片.zip', size: '12.4 MB', progress: 64, status: 'uploading' },
  { uid: 3, name: '劳动合同续签表.xlsx', size: '36 KB', progress: 0, status: 'error' }
])
const images = ref([
  { name: '秋季团建合影', size: '640 KB' },
  { name: '新员工培训', size: '512 KB' },
  { name: '年度表彰大会', size: '780 KB' },
  { name: '消防安全演练', size: '430 KB' },
  { name: '技术分享会', size: '960 KB' },
  { name: '员工生日会', size: '388 KB' }
])

const doneCount = computed(() => queue.value.filter((f) => f.status === 'done').length)

let timer = 0
function tick() {
  let active = false
  queue.value.forEach((f) => {
    if (f.status === 'uploading') {
      active = true
      f.progress = Math.min(100, f.progress + 5 + Math.round(Math.random() * 9))
      if (f.progress >= 100) f.status = 'done'
    }
  })
  if (!active) {
    window.clearInterval(timer)
    timer = 0
  }
}
function startTick() {
  if (!timer) timer = window.setInterval(tick, 420)
}

function onFileChange(file) {
  queue.value.push({
    uid: Date.now() + Math.random(),
    name: file.name,
    size: file.size ? `${Math.max(1, Math.round(file.size / 1024))} KB` : '占位大小',
    progress: 0,
    status: 'uploading'
  })
  startTick()
}

function onPick() {
  const input = document.querySelector('.dropzone input[type="file"]')
  input && input.click()
}

function onClear() {
  window.clearInterval(timer)
  timer = 0
  queue.value = []
  ElMessage.success('队列已清空')
}

function statusText(status) {
  return status === 'done' ? '已完成' : status === 'error' ? '失败' : '上传中'
}

function onRetry(row) {
  row.status = 'uploading'
  row.progress = 0
  startTick()
}

function onRetryAll() {
  queue.value.forEach((f) => {
    if (f.status !== 'done') {
      f.status = 'uploading'
      f.progress = 0
    }
  })
  startTick()
  ElMessage.success('已重新开始（占位交互）')
}

function onPreview(img) {
  ElMessage.info(`预览「${img.name}」（占位交互）`)
}

function onRemoveImg(img) {
  images.value = images.value.filter((i) => i.name !== img.name)
  ElMessage.success('已移除（占位交互）')
}

function onSelectAll() {
  ElMessage.info('批量管理：可勾选图片后统一归档或删除')
}

onBeforeUnmount(() => window.clearInterval(timer))
// 进页面时让「上传中」的两条继续走，看起来像真实队列
startTick()
</script>

<style scoped>
.upload-layout { display: grid; grid-template-columns: minmax(0, 1fr) 262px; gap: 12px; align-items: start; margin-bottom: 12px; }
.upload-main { min-width: 0; }

.dropzone { width: 100%; }
.dropzone :deep(.el-upload) { display: block; }
.dropzone :deep(.el-upload-dragger) {
  padding: 0;
  border: 1px dashed var(--retire-border-strong);
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: var(--retire-surface-2);
  transition: border-color .18s var(--retire-ease), background-color .18s var(--retire-ease);
}
.dropzone :deep(.el-upload-dragger:hover) { border-color: var(--retire-primary); }
.drop-inner { padding: 30px 20px; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.drop-icon { font-size: 34px; color: var(--retire-primary); }
.drop-title { font-size: calc(13.5px * var(--ui-font-scale)); color: var(--retire-text-1); }
.drop-title em { font-style: normal; color: var(--retire-primary); }

.file-cell { display: inline-flex; align-items: center; gap: 6px; }
.empty-hint { padding: 26px 0; color: var(--retire-text-3); font-size: calc(12px * var(--ui-font-scale)); }

.usage-num { font-size: calc(17px * var(--ui-font-scale)); font-weight: 700; color: var(--retire-text-1); }
.usage-row {
  display: flex; justify-content: space-between;
  margin-top: 8px; font-size: calc(12px * var(--ui-font-scale)); color: var(--retire-text-2);
}
.tip-list { margin: 0; padding-left: 18px; }
.tip-list li { margin-bottom: 8px; font-size: calc(12px * var(--ui-font-scale)); line-height: 1.65; color: var(--retire-text-2); }
.tip-list li:last-child { margin-bottom: 0; }

.wall { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; }
.wall-item { position: relative; margin: 0; min-width: 0; }
.wall-img { width: 100%; aspect-ratio: 4 / 3; }
.wall-cap {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  margin-top: 6px; font-size: calc(11.5px * var(--ui-font-scale)); color: var(--retire-text-2);
}
.wall-tools {
  position: absolute; top: 8px; right: 8px;
  display: flex; gap: 6px;
  opacity: 0; transition: opacity .16s var(--retire-ease);
}
.wall-item:hover .wall-tools, .wall-tools:focus-within { opacity: 1; }

@media (max-width: 1200px) {
  .upload-layout { grid-template-columns: minmax(0, 1fr); }
  .wall { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 720px) {
  .wall { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
