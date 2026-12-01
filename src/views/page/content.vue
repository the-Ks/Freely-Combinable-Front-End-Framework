<template>
  <div class="page">
    <header class="page-head">
      <div class="page-head-main">
        <h2 class="page-title">
          通知公告
          <el-tag size="small" effect="plain">企业资讯</el-tag>
        </h2>
        <p class="page-desc">发布公司新闻、制度变更与人事通知，支持置顶推荐与图文混排。</p>
      </div>
      <div class="page-actions">
        <el-button size="small"><el-icon><Picture /></el-icon>素材库</el-button>
        <el-button v-permission="PERM.CONTENT_CREATE" size="small" type="primary" @click="onCreate"><el-icon><Plus /></el-icon>发布公告</el-button>
      </div>
    </header>

    <skeleton-page v-if="loading" />
    <template v-else>
    <!-- 头图区 -->
    <section class="hero">
      <div class="hero-text">
        <div class="hero-eyebrow">K科技 · 企业资讯</div>
        <h3 class="hero-title">让信息流动，让协作更高效</h3>
        <p class="hero-desc">
          这里汇聚公司最新动态、制度更新与重要通知。每一次发布都会同步到消息中心，
          确保全员第一时间了解组织变化，让信息触达无死角。
        </p>
        <div class="hero-actions">
          <el-button type="primary" size="small" @click="onPrimary">查看全部公告</el-button>
          <el-button size="small" @click="onSecondary">订阅更新</el-button>
        </div>
        <div class="hero-meta">
          <span>更新于 2026-11-30</span>
          <span class="dot-sep"></span>
          <span>共 12 条公告</span>
        </div>
      </div>
      <div class="ph-img hero-img"><span>企业宣传图</span></div>
    </section>

    <!-- 卡片 -->
    <div class="card-grid">
      <article v-for="c in cards" :key="c.title" class="panel card">
        <div class="ph-img card-img"><span>{{ c.img }}</span></div>
        <div class="card-body">
          <div class="card-title">{{ c.title }}</div>
          <p class="card-text">{{ c.text }}</p>
          <div class="card-foot">
            <span class="muted">{{ c.meta }}</span>
            <el-button link type="primary" @click="onOpen(c)">查看详情</el-button>
          </div>
        </div>
      </article>
    </div>

    <!-- 图文列表 -->
    <section class="panel">
      <div class="panel-head">
        <div class="panel-title">最新公告 <span class="panel-sub">缩略图 + 摘要</span></div>
        <el-button link type="primary" @click="onOpen(null)">全部公告</el-button>
      </div>
      <div class="panel-body">
        <div class="article-list">
          <article v-for="a in articles" :key="a.title" class="article">
            <div class="ph-img article-img"><span>配图</span></div>
            <div class="article-main">
              <div class="article-title">{{ a.title }}</div>
              <p class="article-desc">{{ a.desc }}</p>
              <div class="article-meta">
                <el-tag size="small" effect="plain">{{ a.tag }}</el-tag>
                <span class="muted">{{ a.time }}</span>
                <span class="muted">阅读 {{ a.views }}</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
    </template>
  </div>
</template>

<script setup>
defineOptions({ name: 'PageContent' })
import { onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Picture, Plus } from '@element-plus/icons-vue'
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

const cards = [
  { title: '2026 年度员工体检安排', text: '体检时间为 12 月 8 日至 12 月 19 日，请各部门按时提交预约名单。', meta: '2026-11-28', img: '体检通知' },
  { title: '内部信息管理平台上线', text: '新平台已覆盖人事、行政、协同等 9 个业务模块，欢迎体验并反馈。', meta: '2026-11-26', img: '平台上线' },
  { title: '第四季度消防安全培训', text: '培训定于下周三下午两点在三层会议室举行，请各部门派人参加。', meta: '2026-11-24', img: '安全培训' }
]

const articles = [
  { title: '关于调整 2026 年冬季作息时间的通知', desc: '自 12 月 1 日起，公司作息时间调整为 9:00—18:00，午休时间保持不变。', tag: '行政事务', time: '2026-11-28', views: 1286 },
  { title: '员工绩效考核办法（2026 修订版）', desc: '新版考核办法优化评价标准，增加团队协作与创新贡献维度，即日起施行。', tag: '制度更新', time: '2026-11-26', views: 964 },
  { title: '技术部前端岗位内部竞聘公告', desc: '为匹配平台建设需要，现面向全员开放高级前端工程师岗位竞聘。', tag: '人事通知', time: '2026-11-22', views: 742 },
  { title: 'K科技秋季团建活动回顾', desc: '本次团建涵盖户外拓展与团队协作项目，共 120 名同事参与，现场反响热烈。', tag: '公司公告', time: '2026-11-18', views: 530 }
]

function onCreate() {
  ElMessage.success('已新建（占位交互）')
}
function onPrimary() {
  ElMessage.info('已展开全部公告列表')
}
function onSecondary() {
  ElMessage.info('已订阅公告更新')
}
function onOpen(item) {
  ElMessage.info(item ? `打开「${item.title}」（占位交互）` : '打开全部内容（占位交互）')
}
</script>

<style scoped>
.hero {
  display: grid; grid-template-columns: minmax(0, 1fr) 42%;
  gap: 24px; align-items: center;
  padding: 22px 24px;
  margin-bottom: 12px;
  border: 1px solid var(--retire-hero-border);
  border-radius: calc(var(--retire-panel-radius) * var(--ui-radius-scale));
  background: var(--retire-hero-bg);
  box-shadow: var(--retire-hero-shadow);
  color: var(--retire-hero-text);
}
.hero-eyebrow { font-size: calc(11px * var(--ui-font-scale)); letter-spacing: 2px; color: var(--retire-hero-sub); }
.hero-title {
  margin: 8px 0 0;
  font-family: var(--retire-font-title);
  letter-spacing: var(--retire-title-ls);
  font-size: calc(24px * var(--ui-font-scale));
  font-weight: 700;
}
.hero-desc { margin: 10px 0 0; max-width: 560px; font-size: calc(13px * var(--ui-font-scale)); line-height: 1.8; color: var(--retire-hero-sub); }
.hero-actions { display: flex; gap: 8px; margin-top: 16px; }
.hero-meta { display: flex; align-items: center; gap: 8px; margin-top: 14px; font-size: calc(11px * var(--ui-font-scale)); color: var(--retire-hero-sub); }
.dot-sep { width: 3px; height: 3px; border-radius: 50%; background: currentColor; opacity: .6; }
.hero-img {
  width: 100%; aspect-ratio: 16 / 9;
  border-style: solid;
  border-color: var(--retire-hero-line);
  background-color: transparent;
  color: var(--retire-hero-sub);
}

.card-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 12px; }
.card { overflow: hidden; }
.card-img { width: 100%; aspect-ratio: 16 / 9; border: 0; border-bottom: 1px dashed var(--retire-border-strong); border-radius: 0; }
.card-body { padding: 12px 14px 10px; }
.card-title { font-size: calc(14px * var(--ui-font-scale)); font-weight: 600; color: var(--retire-text-1); }
.card-text { margin: 6px 0 0; font-size: calc(12px * var(--ui-font-scale)); line-height: 1.7; color: var(--retire-text-2); }
.card-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; }

.article-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 20px; }
.article { display: flex; gap: 12px; min-width: 0; }
.article-img { width: 108px; height: 72px; flex-shrink: 0; }
.article-main { min-width: 0; }
.article-title { font-size: calc(13.5px * var(--ui-font-scale)); font-weight: 600; color: var(--retire-text-1); }
.article-desc {
  margin: 5px 0 0;
  font-size: calc(12px * var(--ui-font-scale)); line-height: 1.65; color: var(--retire-text-2);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.article-meta { display: flex; align-items: center; gap: 10px; margin-top: 8px; flex-wrap: wrap; }

@media (max-width: 1100px) {
  .hero { grid-template-columns: minmax(0, 1fr); }
  .card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .article-list { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 720px) {
  .card-grid { grid-template-columns: minmax(0, 1fr); }
}
</style>
