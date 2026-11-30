<template>
  <div class="file-upload">
    <div class="fu-list">
      <div v-for="(item, index) in items" :key="item.url" class="fu-item" :class="{ 'is-image': isImage }">
        <template v-if="isImage">
          <el-image :src="resolve(item.url)" fit="cover" class="fu-thumb"
                    :preview-src-list="imageUrls" :initial-index="index" preview-teleported />
          <div class="fu-mask">
            <el-button v-if="!disabled" link type="danger" :icon="Delete" @click="remove(index)" />
          </div>
        </template>
        <template v-else>
          <el-icon class="fu-file-icon"><Document /></el-icon>
          <a :href="resolve(item.url)" target="_blank" rel="noopener" class="fu-name">{{ item.name }}</a>
          <el-button v-if="!disabled" link type="danger" :icon="Delete" @click="remove(index)" />
        </template>
      </div>
    </div>

    <el-upload v-if="canAdd" :show-file-list="false" :accept="acceptValue" :disabled="disabled"
               :before-upload="beforeUpload" :http-request="handleRequest">
      <div v-if="isImage" class="fu-add" :class="{ 'is-disabled': disabled }">
        <el-icon v-if="!uploading"><Plus /></el-icon>
        <el-icon v-else class="is-loading"><Loading /></el-icon>
      </div>
      <el-button v-else type="primary" :icon="Upload" :loading="uploading" :disabled="disabled">选择文件</el-button>
    </el-upload>

    <div v-if="tip" class="fu-tip">{{ tip }}</div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Upload, Delete, Document, Loading } from '@element-plus/icons-vue'
import { uploadImage, uploadFile, deleteFile } from '@/api/file'

const props = defineProps({
  /** 单文件为字符串，多文件为字符串数组 */
  modelValue: { type: [String, Array], default: '' },
  /** image：图片模式；file：文件模式 */
  type: { type: String, default: 'image' },
  /** 存储目录前缀，如 notice/attachment */
  dir: { type: String, default: '' },
  /** 最大数量 */
  limit: { type: Number, default: 0 },
  /** 单文件大小上限（MB） */
  maxSize: { type: Number, default: 8 },
  /** 自定义 accept，不传按 type 使用默认值 */
  accept: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  tip: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue', 'change'])

const serverBase = import.meta.env.VITE_APP_SERVER || ''
const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
const FILE_ACCEPT = '.jpg,.jpeg,.png,.gif,.bmp,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.zip,.rar,.7z'

const uploading = ref(false)
/** url -> { objectName, name } */
const meta = ref({})

const isImage = computed(() => props.type !== 'file')
const limitCount = computed(() => (props.limit > 0 ? props.limit : (isImage.value ? 1 : 5)))
const acceptValue = computed(() => props.accept || (isImage.value ? 'image/*' : FILE_ACCEPT))

const items = computed(() => {
  const value = props.modelValue
  const urls = Array.isArray(value) ? value : (value ? [value] : [])
  return urls.filter(Boolean).map(url => {
    const info = meta.value[url] || {}
    return { url, name: info.name || fileNameOf(url), objectName: info.objectName || '' }
  })
})
const imageUrls = computed(() => items.value.map(i => resolve(i.url)))
const canAdd = computed(() => items.value.length < limitCount.value)

function resolve(url) {
  if (!url) return ''
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url
  return serverBase + url
}

function fileNameOf(url) {
  const clean = String(url).split('?')[0]
  return decodeURIComponent(clean.substring(clean.lastIndexOf('/') + 1)) || '附件'
}

function extOf(name) {
  const dot = String(name || '').lastIndexOf('.')
  return dot > -1 ? name.substring(dot + 1).toLowerCase() : ''
}

function beforeUpload(file) {
  if (file.size > props.maxSize * 1024 * 1024) {
    ElMessage.error(`文件大小不能超过 ${props.maxSize}MB`)
    return false
  }
  if (isImage.value) {
    const ext = extOf(file.name)
    if (!file.type.startsWith('image/') && !IMAGE_EXT.includes(ext)) {
      ElMessage.error('只能上传图片文件')
      return false
    }
  } else if (!FILE_ACCEPT.split(',').includes('.' + extOf(file.name))) {
    ElMessage.error('不支持的文件类型')
    return false
  }
  return true
}

async function handleRequest(options) {
  uploading.value = true
  try {
    const res = isImage.value ? await uploadImage(options.file) : await uploadFile(options.file, props.dir)
    if (!res.url) {
      ElMessage.error('上传失败：未返回文件地址')
      return
    }
    meta.value[res.url] = { objectName: res.objectName, name: res.originalName || options.file.name }
    const urls = items.value.map(i => i.url).concat(res.url).slice(0, limitCount.value)
    emit('update:modelValue', limitCount.value === 1 ? res.url : urls)
    emit('change', { url: res.url, objectName: res.objectName, response: res })
    ElMessage.success('上传成功')
  } catch (e) {
    // 错误提示由请求拦截器统一处理
  } finally {
    uploading.value = false
  }
}

async function remove(index) {
  const target = items.value[index]
  if (!target) return
  const rest = items.value.filter((_, i) => i !== index).map(i => i.url)
  emit('update:modelValue', limitCount.value === 1 ? '' : rest)
  emit('change', { url: target.url, objectName: target.objectName, removed: true })
  if (target.objectName) {
    try {
      await deleteFile(target.objectName)
    } catch (e) {
      // 对象可能已被清理，忽略删除失败
    }
  }
}
</script>

<style scoped>
.file-upload { width: 100%; }
.fu-list { display: flex; flex-wrap: wrap; gap: 8px; }
.fu-item { position: relative; display: flex; align-items: center; gap: 6px; }
.fu-item.is-image { width: 92px; height: 92px; }
.fu-thumb { width: 92px; height: 92px; border-radius: 4px; border: 1px solid #dcdfe6; display: block; }
.fu-mask {
  position: absolute; inset: 0; border-radius: 4px; background: rgba(0, 0, 0, .45);
  display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity .2s;
}
.fu-item.is-image:hover .fu-mask { opacity: 1; }
.fu-add {
  width: 92px; height: 92px; border: 1px dashed #dcdfe6; border-radius: 4px; cursor: pointer;
  display: flex; align-items: center; justify-content: center; color: #8c939d; font-size: 22px;
}
.fu-add:hover { border-color: var(--el-color-primary); color: var(--el-color-primary); }
.fu-add.is-disabled { cursor: not-allowed; background: #f5f7fa; }
.fu-item:not(.is-image) {
  padding: 4px 8px; border: 1px solid #e4e7ed; border-radius: 4px; background: #fafafa; max-width: 100%;
}
.fu-file-icon { color: #909399; }
.fu-name { font-size: 13px; color: var(--el-color-primary); text-decoration: none; max-width: 320px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fu-tip { font-size: 12px; color: #909399; line-height: 1.8; margin-top: 4px; }
</style>
