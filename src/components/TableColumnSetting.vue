<template>
  <el-popover :width="260" trigger="click" placement="bottom-start">
    <template #reference>
      <el-button size="small" text>
        <el-icon><Setting /></el-icon>列设置
      </el-button>
    </template>
    <div class="col-settings">
      <div class="col-settings-title">显示列</div>
      <label
        v-for="c in columns"
        :key="c.prop"
        class="col-item"
        :class="{ hidden: !visible[c.prop] }"
      >
        <el-checkbox :model-value="visible[c.prop]" :value="c.prop" @change="toggle(c.prop)" />
        <span>{{ c.label }}</span>
        <el-checkbox
          v-if="c.fixedable"
          :model-value="fixedCol[c.prop]"
          :value="c.prop"
          class="col-fixed"
          @change="toggleFixed(c.prop)"
        >固定</el-checkbox>
      </label>
      <div class="col-actions">
        <el-button size="small" text @click="resetAll">恢复默认</el-button>
      </div>
    </div>
  </el-popover>
</template>

<script setup>
import { onMounted, reactive } from 'vue'
import { Setting } from '@element-plus/icons-vue'

const props = defineProps({
  /** [{ prop, label, fixedable }] */
  columns: { type: Array, required: true },
  /** localStorage 键，按表隔离记忆 */
  storageKey: { type: String, required: true }
})

const emit = defineEmits(['update:columns'])

const visible = reactive({})
const fixedCol = reactive({})

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem('frame-cols:' + props.storageKey) || '{}')
    props.columns.forEach((c) => {
      visible[c.prop] = raw[c.prop]?.show !== false
      fixedCol[c.prop] = !!raw[c.prop]?.fixed
    })
  } catch (e) {
    props.columns.forEach((c) => {
      visible[c.prop] = true
      fixedCol[c.prop] = false
    })
  }
}

function persist() {
  const out = {}
  props.columns.forEach((c) => {
    out[c.prop] = { show: !!visible[c.prop], fixed: !!fixedCol[c.prop] }
  })
  localStorage.setItem('frame-cols:' + props.storageKey, JSON.stringify(out))
  emit('update:columns', out)
}

function toggle(prop) {
  visible[prop] = !visible[prop]
  persist()
}

function toggleFixed(prop) {
  fixedCol[prop] = !fixedCol[prop]
  persist()
}

function resetAll() {
  props.columns.forEach((c) => {
    visible[c.prop] = true
    fixedCol[c.prop] = false
  })
  persist()
}

onMounted(load)

defineExpose({ getConfig: () => ({ visible: { ...visible }, fixed: { ...fixedCol } }) })
</script>

<style scoped>
.col-settings-title {
  font-size: calc(12px * var(--ui-font-scale));
  color: var(--retire-text-3);
  margin-bottom: 8px;
}
.col-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 4px;
  font-size: calc(13px * var(--ui-font-scale));
  color: var(--retire-text-2);
  cursor: pointer;
}
.col-item.hidden {
  color: var(--retire-text-3);
  text-decoration: line-through;
}
.col-fixed {
  margin-left: auto;
}
.col-actions {
  border-top: 1px solid var(--retire-border);
  margin-top: 8px;
  padding-top: 8px;
  text-align: right;
}
</style>
