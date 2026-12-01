<template>
  <div class="page">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          员工台账
          <el-tag size="small" effect="plain">员工信息</el-tag>
        </h2>
        <p class="page-desc">集中维护全公司员工档案，支持按部门、在职状态筛选，批量导入导出与信息变更。</p>
      </div>
      <div class="page-actions">
        <el-button size="small" @click="onRefresh">
          <el-icon><Refresh /></el-icon>刷新
        </el-button>
        <el-button v-permission="PERM.LIST_CREATE" size="small" type="primary" @click="openCreate">
          <el-icon><Plus /></el-icon>新建员工
        </el-button>
      </div>
    </header>

    <!-- 筛选区 -->
    <section class="panel">
      <div class="panel-body">
        <div class="filter-bar">
          <div class="filter-item">
            <span class="filter-label">关键词</span>
            <el-input
              v-model="query.keyword"
              size="small"
              clearable
              placeholder="姓名 / 工号"
              style="width: 180px"
              @keyup.enter="onSearch"
            />
          </div>
          <div class="filter-item">
            <span class="filter-label">所属部门</span>
            <el-select v-model="query.type" size="small" clearable placeholder="全部" style="width: 128px">
              <el-option v-for="t in TYPES" :key="t" :label="t" :value="t" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">在职状态</span>
            <el-select v-model="query.status" size="small" clearable placeholder="全部" style="width: 128px">
              <el-option v-for="s in STATUS" :key="s.text" :label="s.text" :value="s.text" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">入职日期</span>
            <el-date-picker
              v-model="query.range"
              size="small"
              type="daterange"
              value-format="YYYY-MM-DD"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 236px"
            />
          </div>
          <div class="filter-actions">
            <el-button size="small" type="primary" @click="onSearch">
              <el-icon><Search /></el-icon>查询
            </el-button>
            <el-button size="small" @click="onReset">重置</el-button>
          </div>
        </div>
      </div>
    </section>

    <!-- 表格区：首屏骨架，数据就绪后替换为真实表格 -->
    <section class="panel">
      <div class="panel-body">
        <skeleton-table v-if="loading" />
        <template v-else>
        <div class="tool-row">
          <div class="tool-left">
            <el-button v-permission="PERM.LIST_CREATE" size="small" type="primary" plain @click="openCreate">
              <el-icon><Plus /></el-icon>新建
            </el-button>
            <el-button v-permission="PERM.LIST_REMOVE" size="small" :disabled="!selection.length" @click="onBatchDelete">批量删除</el-button>
            <el-button v-permission="PERM.LIST_IMPORT" size="small">
              <el-icon><Upload /></el-icon>导入
            </el-button>
            <el-button v-permission="PERM.LIST_EXPORT" size="small" @click="onExport">
              <el-icon><Download /></el-icon>导出
            </el-button>
            <span v-if="selection.length" class="muted">已选 {{ selection.length }} 项</span>
          </div>
          <div class="tool-right">
            <span class="muted">共 {{ filtered.length }} 条</span>
            <TableColumnSetting
              ref="colRef"
              storage-key="demo-list"
              :columns="COLUMNS"
              @update:columns="onColsChange"
            />
            <el-button size="small" circle title="刷新" @click="onRefresh">
              <el-icon><Refresh /></el-icon>
            </el-button>
          </div>
        </div>

        <el-table
          :data="pageRows"
          size="small"
          border
          stripe
          row-key="id"
          :default-sort="{ prop: '', order: '' }"
          @selection-change="(v) => (selection = v)"
          @sort-change="onSortChange"
        >
          <el-table-column type="selection" width="44" />
          <el-table-column
            v-if="colVisible('code')"
            prop="code"
            label="工号"
            width="112"
            sortable="custom"
            :fixed="colFixed('code')"
          />
          <el-table-column v-if="colVisible('name')" prop="name" label="姓名" min-width="160">
            <template #default="{ row }">
              <el-button link type="primary" @click="goDetail(row)">{{ row.name }}</el-button>
            </template>
          </el-table-column>
          <el-table-column v-if="colVisible('type')" prop="type" label="所属部门" width="110">
            <template #default="{ row }">
              <el-tag size="small" effect="plain">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column v-if="colVisible('status')" prop="status" label="状态" width="102">
            <template #default="{ row }">
              <el-tag size="small" :type="statusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column v-if="colVisible('owner')" prop="owner" label="直属主管" width="104" />
          <el-table-column
            v-if="colVisible('date')"
            prop="date"
            label="入职日期"
            width="152"
            sortable="custom"
            :fixed="colFixed('date')"
          />
          <el-table-column label="操作" width="182" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="goDetail(row)">查看</el-button>
              <el-button v-permission="PERM.LIST_EDIT" link type="primary" @click="openEdit(row)">编辑</el-button>
              <el-button v-permission="PERM.LIST_REMOVE" link type="danger" @click="onDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pager">
          <el-pagination
            v-model:current-page="page"
            v-model:page-size="size"
            :page-sizes="[8, 10, 20]"
            :total="filtered.length"
            layout="total, sizes, prev, pager, next, jumper"
            background
            size="small"
          />
        </div>
        </template>
      </div>
    </section>

    <!-- 新建 / 编辑 -->
    <el-dialog
      v-model="dialog"
      :title="editingId ? '编辑员工信息' : '新建员工'"
      width="520px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入员工姓名" maxlength="30" show-word-limit />
        </el-form-item>
        <el-form-item label="所属部门" prop="type">
          <el-select v-model="form.type" placeholder="请选择" style="width: 100%">
            <el-option v-for="t in TYPES" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="在职状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio-button v-for="s in STATUS" :key="s.text" :value="s.text">{{ s.text }}</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="直属主管" prop="owner">
          <el-select v-model="form.owner" placeholder="请选择" style="width: 100%">
            <el-option v-for="o in OWNERS" :key="o" :label="o" :value="o" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="选填，如岗位变动、考勤说明等，最多 200 字" maxlength="200" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="onSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageList' })
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Plus, Refresh, Search, Upload } from '@element-plus/icons-vue'
import { useLoading } from '@/composables/useLoading'
import { fetchPageRows } from '@/api/pageData'
import { PERM } from '@/config/permissions'
import { DEPARTMENTS, OWNERS, STAFF } from '@/config/demoData'
import SkeletonTable from '@/components/Skeleton/SkeletonTable.vue'

const router = useRouter()

const TYPES = DEPARTMENTS
const STATUS = [
  { text: '在职', type: 'success' },
  { text: '休假', type: 'warning' },
  { text: '离职', type: 'info' }
]

/** 首屏骨架：数据未就绪时表格区显示骨架，就绪后替换 */
const loading = useLoading(true)

/** 演示员工数据：取自统一场景字典，刷新不会跳动；接真实接口后整段替换即可 */
function buildRows() {
  return STAFF.map((person, i) => ({
    id: i + 1,
    code: person.no,
    name: person.name,
    type: person.dept,
    status: person.status,
    owner: OWNERS[(i + 1) % OWNERS.length],
    date: person.hired
  }))
}

const rows = ref([])

onMounted(async () => {
  const { rows: list } = await fetchPageRows(buildRows)
  rows.value = list
  loading.value = false
})

const query = reactive({ keyword: '', type: '', status: '', range: null })
const page = ref(1)
const size = ref(10)
const selection = ref([])

const filtered = computed(() => {
  const kw = query.keyword.trim()
  const list = rows.value.filter((r) => {
    if (kw && !`${r.name}${r.code}`.includes(kw)) return false
    if (query.type && r.type !== query.type) return false
    if (query.status && r.status !== query.status) return false
    if (query.range && query.range.length === 2) {
      const day = r.date.slice(0, 10)
      if (day < query.range[0] || day > query.range[1]) return false
    }
    return true
  })
  // 表头排序：在筛选结果上排序，不影响数据源
  if (sortState.prop) {
    const dir = sortState.order === 'ascending' ? 1 : -1
    const val = (r) => {
      const v = r[sortState.prop]
      return typeof v === 'string' ? v.localeCompare('zh-CN') : v - 0
    }
    return [...list].sort((a, b) => {
      const va = val(a)
      const vb = val(b)
      if (va < vb) return -1 * dir
      if (va > vb) return 1 * dir
      return 0
    })
  }
  return list
})

const pageRows = computed(() => {
  const start = (page.value - 1) * size.value
  return filtered.value.slice(start, start + size.value)
})

/** 筛选后当前页可能越界，回到第一页 */
watch(
  () => [query.keyword, query.type, query.status, query.range, size.value],
  () => {
    page.value = 1
  }
)

function statusType(text) {
  return (STATUS.find((s) => s.text === text) || {}).type || 'info'
}

function onSearch() {
  page.value = 1
}

function onReset() {
  Object.assign(query, { keyword: '', type: '', status: '', range: null })
  page.value = 1
}

function onRefresh() {
  ElMessage.success('已刷新（占位交互）')
}

/* ---------- 列设置与导出（P1-6） ---------- */
import TableColumnSetting from '@/components/TableColumnSetting.vue'
import { exportCsv } from '@/utils/export'

const COLUMNS = [
  { prop: 'code', label: '编号', fixedable: true },
  { prop: 'name', label: '名称', fixedable: false },
  { prop: 'type', label: '所属部门', fixedable: false },
  { prop: 'status', label: '状态', fixedable: false },
  { prop: 'owner', label: '负责人', fixedable: false },
  { prop: 'date', label: '入职日期', fixedable: true }
]
const colRef = ref(null)
const colConfig = reactive({ visible: {}, fixed: {} })

function onColsChange(cfg) {
  Object.assign(colConfig, cfg)
}

function colVisible(prop) {
  return colConfig.visible[prop] !== false
}

function colFixed(prop) {
  return colConfig.fixed[prop] ? 'left' : false
}

function onExport() {
  const cols = COLUMNS.filter((c) => colVisible(c.prop))
  const res = exportCsv(pageRows.value, cols, '员工台账')
  if (!res.ok) ElMessage.warning(res.reason)
  else ElMessage.success(`已导出 ${pageRows.value.length} 行`)
}

/** 表头排序：client 侧对当前结果集排序（真实接口时由 useTable 透传 orderBy） */
const sortState = reactive({ prop: '', order: '' })
function onSortChange({ prop, order }) {
  sortState.prop = prop || ''
  sortState.order = order || ''
}

function goDetail(row) {
  router.push({ path: '/nav2/detail', query: { id: row.code } })
}

/* ---------- 弹窗 ---------- */
const dialog = ref(false)
const saving = ref(false)
const editingId = ref(0)
const formRef = ref()
const form = reactive({ name: '', type: DEPARTMENTS[0], status: '在职', owner: OWNERS[0], remark: '' })
const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择所属部门', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }],
  owner: [{ required: true, message: '请选择负责人', trigger: 'change' }]
}

function openCreate() {
  editingId.value = 0
  dialog.value = true
}

function openEdit(row) {
  editingId.value = row.id
  Object.assign(form, { name: row.name, type: row.type, status: row.status, owner: row.owner, remark: '' })
  dialog.value = true
}

function resetForm() {
  Object.assign(form, { name: '', type: DEPARTMENTS[0], status: '在职', owner: OWNERS[0], remark: '' })
  editingId.value = 0
  formRef.value && formRef.value.clearValidate()
}

async function onSubmit() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  saving.value = true
  try {
    if (editingId.value) {
      const row = rows.value.find((r) => r.id === editingId.value)
      if (row) Object.assign(row, { name: form.name, type: form.type, status: form.status, owner: form.owner })
      ElMessage.success('已保存（占位交互）')
    } else {
      const id = Math.max(0, ...rows.value.map((r) => r.id)) + 1
      rows.value.unshift({
        id,
        code: `HC-${1200 + id}`,
        name: form.name,
        type: form.type,
        status: form.status,
        owner: form.owner,
        date: '2026-11-30 10:24'
      })
      ElMessage.success('已新建（占位交互）')
    }
    dialog.value = false
  } finally {
    saving.value = false
  }
}

function onDelete(row) {
  ElMessageBox.confirm(`确定删除「${row.name}」吗？`, '删除确认', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消'
  })
    .then(() => {
      rows.value = rows.value.filter((r) => r.id !== row.id)
      ElMessage.success('已删除（占位交互）')
    })
    .catch(() => {})
}

function onBatchDelete() {
  const count = selection.value.length
  if (!count) return
  ElMessageBox.confirm(`确定删除选中的 ${count} 条记录吗？`, '批量删除', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消'
  })
    .then(() => {
      const ids = new Set(selection.value.map((r) => r.id))
      rows.value = rows.value.filter((r) => !ids.has(r.id))
      selection.value = []
      ElMessage.success(`已删除 ${count} 条（占位交互）`)
    })
    .catch(() => {})
}
</script>

<style scoped>
.page :deep(.el-table) { border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale)); }
</style>
