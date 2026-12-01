<template>
  <div class="page">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          消息中心
          <el-tag size="small" effect="plain">站内消息</el-tag>
        </h2>
        <p class="page-desc">汇总系统通知、待办审批与平台公告，支持已读/未读切换与分类筛选。</p>
      </div>
      <div class="page-actions">
        <el-button size="small" @click="markAllRead">全部已读</el-button>
        <el-button v-permission="PERM.MESSAGE_SETTING" size="small" type="primary" plain @click="onSetting"><el-icon><Setting /></el-icon>消息设置</el-button>
      </div>
    </header>

    <skeleton-page v-if="loading" />
    <template v-else>
    <div class="msg-layout">
      <!-- 分类 -->
      <aside class="panel msg-cats">
        <button
          v-for="c in categories"
          :key="c.id"
          type="button"
          class="cat-item"
          :class="{ active: category === c.id }"
          @click="category = c.id"
        >
          <el-icon><component :is="c.icon" /></el-icon>
          <span class="cat-name">{{ c.name }}</span>
          <span class="cat-count">{{ countOf(c.id) }}</span>
        </button>
        <div class="cat-foot muted">共 {{ messages.length }} 条消息，{{ unread }} 条未读</div>
      </aside>

      <!-- 列表 -->
      <section class="panel msg-list">
        <div class="panel-head">
          <div class="panel-title">{{ currentCategoryName }}</div>
          <span class="muted">{{ filtered.length }} 条</span>
        </div>
        <div class="list-body">
          <button
            v-for="m in filtered"
            :key="m.id"
            type="button"
            class="msg-item"
            :class="{ active: activeId === m.id, unread: !m.read }"
            @click="open(m)"
          >
            <div class="msg-item-top">
              <span class="msg-title">{{ m.title }}</span>
              <span class="msg-time">{{ m.time }}</span>
            </div>
            <div class="msg-snippet">{{ m.snippet }}</div>
            <div class="msg-tags">
              <el-tag size="small" effect="plain" :type="tagType(m.category)">{{ m.category }}</el-tag>
              <span v-if="!m.read" class="unread-dot">未读</span>
            </div>
          </button>
          <div v-if="!filtered.length" class="list-empty">
            <el-empty description="这个分类下暂时没有消息" :image-size="80" />
          </div>
        </div>
      </section>

      <!-- 详情 -->
      <section class="panel msg-detail">
        <template v-if="active">
          <div class="panel-head">
            <div class="panel-title">{{ active.title }}</div>
            <div class="detail-actions">
              <el-button link type="primary" @click="toggleRead(active)">{{ active.read ? '标记未读' : '标记已读' }}</el-button>
              <el-button v-permission="PERM.MESSAGE_REMOVE" link type="danger" @click="remove(active)">删除</el-button>
            </div>
          </div>
          <div class="panel-body">
            <div class="detail-meta">
              <el-tag size="small" effect="plain">{{ active.category }}</el-tag>
              <span class="muted">发布人：{{ active.from }}</span>
              <span class="muted">{{ active.time }}</span>
            </div>

            <div class="detail-body">
              <p>{{ active.content }}</p>
              <p>如有疑问，请联系发布人或对应部门。重要通知会同步发送至企业邮箱，请及时查阅。</p>
              <div class="ph-img detail-img"><span>通知配图</span></div>
            </div>

            <div class="detail-foot">
              <span class="muted">消息编号 {{ active.code }}</span>
              <div class="foot-actions">
                <el-button size="small" @click="onLater">稍后处理</el-button>
                <el-button size="small" type="primary" @click="onHandle">前往处理</el-button>
              </div>
            </div>
          </div>
        </template>
        <div v-else class="detail-empty">
          <el-empty description="从左侧选择一条消息查看详情" :image-size="90" />
        </div>
      </section>
    </div>
    </template>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageMessage' })
import { computed, onMounted, ref } from 'vue'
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
import { Bell, ChatDotRound, Setting, Tickets, Warning } from '@element-plus/icons-vue'

const categories = [
  { id: 'all', name: '全部消息', icon: ChatDotRound },
  { id: '系统通知', name: '系统通知', icon: Bell },
  { id: '待办', name: '待办提醒', icon: Tickets },
  { id: '公告', name: '平台公告', icon: Warning }
]

const messages = ref([
  {
    id: 1,
    code: 'MSG-20261201-01',
    category: '系统通知',
    title: '账号安全验证提醒',
    snippet: '您的账号于今日完成安全验证，登录设备为 Windows 客户端。',
    content: '您的账号于 2026-12-01 08:32 完成一次安全验证，登录设备为 Windows 客户端，IP 归属地为北京。若非本人操作，请立即修改密码并联系系统管理员。',
    from: '系统',
    time: '10:24',
    read: false
  },
  {
    id: 2,
    code: 'MSG-20261201-02',
    category: '待办',
    title: '员工入职信息待审核',
    snippet: '新员工林悦的入职登记已提交，请在今天 18:00 前完成审核。',
    content: '人力资源部提交的入职登记（工号 HC-1162，姓名：林悦，部门：人力资源部）等待您审核，请在截止时间前处理并反馈。',
    from: '李思雨',
    time: '09:48',
    read: false
  },
  {
    id: 3,
    code: 'MSG-20261130-03',
    category: '公告',
    title: '平台例行维护通知',
    snippet: '平台将于本周六凌晨进行例行维护，期间部分功能不可用。',
    content: '为提升服务质量，平台计划于本周六 00:00 - 04:00 进行例行维护。维护期间员工台账、附件归档等功能暂时不可用，请提前安排工作。',
    from: '平台运营',
    time: '昨天',
    read: true
  },
  {
    id: 4,
    code: 'MSG-20261130-04',
    category: '系统通知',
    title: '权限变更已生效',
    snippet: '管理员已更新您的数据查看范围，新增人力数据模块访问权限。',
    content: '系统管理员于 2026-11-30 17:05 更新了您的数据查看范围，新增「人力数据」模块访问权限，改动已即时生效。',
    from: '系统',
    time: '昨天',
    read: true
  },
  {
    id: 5,
    code: 'MSG-20261128-05',
    category: '待办',
    title: '调岗审批待处理',
    snippet: '编号 HC-1063 的调岗申请已流转到您这里，请尽快审批。',
    content: '员工赵磊提交的调岗申请（编号 HC-1063）已流转至您处，申请由技术部转入运营部，请审批。',
    from: '刘晓芸',
    time: '11-28',
    read: true
  },
  {
    id: 6,
    code: 'MSG-20261127-06',
    category: '公告',
    title: '平台 V1.2 版本上线',
    snippet: '新版本已上线，本次更新包含列表筛选、导出与消息中心改版。',
    content: '企业内部信息管理平台 V1.2 已上线，本次更新包含员工台账筛选与导出、消息中心改版、附件批量归档等能力，欢迎体验。',
    from: '平台运营',
    time: '11-27',
    read: true
  }
])

const category = ref('all')
const activeId = ref(1)

const unread = computed(() => messages.value.filter((m) => !m.read).length)
const currentCategoryName = computed(() => (categories.find((c) => c.id === category.value) || {}).name || '')
const filtered = computed(() =>
  category.value === 'all' ? messages.value : messages.value.filter((m) => m.category === category.value)
)
const active = computed(() => messages.value.find((m) => m.id === activeId.value) || null)

function countOf(id) {
  return id === 'all' ? messages.value.length : messages.value.filter((m) => m.category === id).length
}

function tagType(cat) {
  return cat === '待办' ? 'warning' : cat === '公告' ? 'success' : 'primary'
}

function open(m) {
  activeId.value = m.id
  m.read = true
}

function toggleRead(m) {
  m.read = !m.read
}

function remove(m) {
  messages.value = messages.value.filter((x) => x.id !== m.id)
  if (activeId.value === m.id) activeId.value = messages.value[0] ? messages.value[0].id : 0
  ElMessage.success('已删除（占位交互）')
}

function markAllRead() {
  messages.value.forEach((m) => (m.read = true))
  ElMessage.success('已全部标记为已读')
}

function onSetting() {
  ElMessage.info('消息设置：可按分类配置站内/邮件/短信提醒')
}
function onLater() {
  ElMessage.info('已稍后处理（占位交互）')
}
function onHandle() {
  ElMessage.success('已跳转处理页（占位交互）')
}
</script>

<style scoped>
.msg-layout {
  display: grid;
  grid-template-columns: 176px minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 12px;
  align-items: stretch;
  min-height: 520px;
}

.msg-cats { padding: 8px; align-self: start; }
.cat-item {
  width: 100%;
  display: flex; align-items: center; gap: 8px;
  padding: 9px 10px; margin-bottom: 4px;
  border: 1px solid transparent;
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: transparent;
  color: var(--retire-text-2);
  font-size: calc(12.5px * var(--ui-font-scale));
  cursor: pointer; text-align: left;
  transition: color .16s, background-color .16s, border-color .16s;
}
.cat-item:hover { background: var(--retire-surface-2); color: var(--retire-text-1); }
.cat-item.active {
  border-color: var(--retire-primary);
  background: var(--retire-primary-light);
  color: var(--retire-primary-dark);
  font-weight: 600;
}
.cat-name { flex: 1; min-width: 0; }
.cat-count {
  min-width: 20px; padding: 0 5px;
  border-radius: 9px;
  background: var(--retire-surface-2);
  color: var(--retire-text-3);
  font-size: calc(10.5px * var(--ui-font-scale));
  text-align: center;
}
.cat-item.active .cat-count { background: var(--retire-surface); color: var(--retire-primary-dark); }
.cat-foot { padding: 10px 10px 2px; line-height: 1.6; }

.msg-list { display: flex; flex-direction: column; min-height: 0; }
.list-body { flex: 1; overflow: auto; padding: 6px; }
.msg-item {
  width: 100%; display: block; text-align: left;
  padding: 10px 12px; margin-bottom: 4px;
  border: 1px solid transparent;
  border-radius: calc(var(--retire-ui-radius) * var(--ui-radius-scale));
  background: transparent; cursor: pointer;
  transition: background-color .16s, border-color .16s;
}
.msg-item:hover { background: var(--retire-surface-2); }
.msg-item.active { border-color: var(--retire-primary); background: var(--retire-primary-light); }
.msg-item-top { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.msg-title { font-size: calc(12.5px * var(--ui-font-scale)); color: var(--retire-text-1); font-weight: 500; }
.msg-item.unread .msg-title { font-weight: 700; }
.msg-time { flex-shrink: 0; font-size: calc(10.5px * var(--ui-font-scale)); color: var(--retire-text-3); }
.msg-snippet {
  margin-top: 4px;
  font-size: calc(11.5px * var(--ui-font-scale)); line-height: 1.6; color: var(--retire-text-3);
  display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden;
}
.msg-tags { display: flex; align-items: center; gap: 8px; margin-top: 7px; }
.unread-dot { font-size: calc(10.5px * var(--ui-font-scale)); color: var(--el-color-danger); }
.list-empty { padding: 24px 0; }

.msg-detail { display: flex; flex-direction: column; min-height: 0; }
.detail-actions { display: flex; gap: 8px; }
.detail-meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding-bottom: 12px; border-bottom: 1px dashed var(--retire-border); }
.detail-body { padding: 14px 0 6px; }
.detail-body p { margin: 0 0 12px; font-size: calc(13px * var(--ui-font-scale)); line-height: 1.8; color: var(--retire-text-2); }
.detail-img { width: 100%; max-width: 420px; aspect-ratio: 16 / 9; margin-top: 6px; }
.detail-foot {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  margin-top: 18px; padding-top: 12px;
  border-top: 1px solid var(--retire-border);
}
.foot-actions { display: flex; gap: 8px; }
.detail-empty { flex: 1; display: flex; align-items: center; justify-content: center; }

@media (max-width: 1280px) {
  .msg-layout { grid-template-columns: 170px minmax(0, 1fr); }
  .msg-detail { grid-column: 1 / -1; min-height: 300px; }
}
@media (max-width: 860px) {
  .msg-layout { grid-template-columns: minmax(0, 1fr); }
  .msg-list { max-height: 320px; }
}
</style>
