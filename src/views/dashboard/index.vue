<template>
  <div class="widget-board">
    <div class="board-bar">
      <div>
        <div class="board-title">工作台</div>
        <div class="board-sub">{{ settings.summary }} · {{ settings.enabledModules.length }} 个模块已启用</div>
      </div>
      <el-button size="small" @click="settings.openSettings('modules')">
        <el-icon><Setting /></el-icon>
        <span>编排模块</span>
      </el-button>
    </div>

    <div v-if="settings.enabledModules.length" class="widget-grid">
      <section
        v-for="m in settings.enabledModules"
        :key="m.id"
        class="widget-wrap"
        :class="[`span-${m.span}`, { dragging: draggingId === m.id }]"
        draggable="true"
        @dragstart="onDragStart(m.id)"
        @dragend="draggingId = ''"
        @dragover.prevent
        @drop="onDrop(m.id)"
      >
        <component :is="widgetMap[m.id]" />

        <div class="widget-tools">
          <button type="button" title="从工作台移除（可在「框架调节」页恢复）" @click="settings.toggleModule(m.id)">
            <el-icon><Close /></el-icon>
          </button>
        </div>
      </section>
    </div>

    <el-empty v-else description="还没有显示任何模块，去「框架调节」添加" :image-size="90">
      <el-button type="primary" @click="settings.openSettings('modules')">去框架调节</el-button>
    </el-empty>
  </div>
</template>

<script setup>
defineOptions({ name: 'DashboardPage' })
import { ref } from 'vue'
import { Setting, Close } from '@element-plus/icons-vue'
import { useSettingsStore } from '@/store/modules/settings'
import WelcomeWidget from '@/components/DashboardWidgets/WelcomeWidget.vue'
import QuickEntryWidget from '@/components/DashboardWidgets/QuickEntryWidget.vue'
import StatWidget from '@/components/DashboardWidgets/StatWidget.vue'
import ChartWidget from '@/components/DashboardWidgets/ChartWidget.vue'
import NoticeWidget from '@/components/DashboardWidgets/NoticeWidget.vue'
import TodoWidget from '@/components/DashboardWidgets/TodoWidget.vue'
import ScheduleWidget from '@/components/DashboardWidgets/ScheduleWidget.vue'
import ProjectWidget from '@/components/DashboardWidgets/ProjectWidget.vue'
import DocWidget from '@/components/DashboardWidgets/DocWidget.vue'
import RecentWidget from '@/components/DashboardWidgets/RecentWidget.vue'
import SystemWidget from '@/components/DashboardWidgets/SystemWidget.vue'
import ThemeTipWidget from '@/components/DashboardWidgets/ThemeTipWidget.vue'

const settings = useSettingsStore()
const draggingId = ref('')

const widgetMap = {
  welcome: WelcomeWidget,
  quick: QuickEntryWidget,
  stats: StatWidget,
  chart: ChartWidget,
  notice: NoticeWidget,
  todo: TodoWidget,
  schedule: ScheduleWidget,
  project: ProjectWidget,
  docs: DocWidget,
  recent: RecentWidget,
  system: SystemWidget,
  themeTip: ThemeTipWidget
}

function onDragStart(id) {
  draggingId.value = id
}
function onDrop(id) {
  if (draggingId.value && draggingId.value !== id) settings.moveModule(draggingId.value, id)
  draggingId.value = ''
}
</script>

<style scoped>
.widget-board {
  padding: 2px 0 16px;
}
.board-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.board-title {
  font-family: var(--retire-font-title);
  letter-spacing: var(--retire-title-ls);
  font-size: calc(18px * var(--ui-font-scale));
  font-weight: 700;
  color: var(--retire-text-1);
}
.board-sub {
  margin-top: 4px;
  font-size: calc(11.5px * var(--ui-font-scale));
  color: var(--retire-text-3);
}

.widget-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 14px;
  align-items: start;
}
.span-4 {
  grid-column: span 4;
}
.span-6 {
  grid-column: span 6;
}
.span-8 {
  grid-column: span 8;
}
.span-12 {
  grid-column: span 12;
}

.widget-wrap {
  position: relative;
  min-width: 0;
  transition: opacity 0.18s var(--retire-ease);
}
.widget-wrap.dragging {
  opacity: 0.45;
}
.widget-wrap :deep(.widget-card) {
  height: 100%;
}

.widget-tools {
  position: absolute;
  top: 10px;
  right: 10px;
  opacity: 0;
  transition: opacity 0.16s var(--retire-ease);
}
.widget-wrap:hover .widget-tools,
.widget-tools:focus-within {
  opacity: 1;
}
.widget-tools button {
  width: 22px;
  height: 22px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--retire-border);
  border-radius: 50%;
  background: var(--retire-surface);
  color: var(--retire-text-3);
  cursor: pointer;
}
.widget-tools button:hover {
  color: var(--el-color-danger);
  border-color: var(--el-color-danger);
}
.widget-tools:focus-visible {
  outline: 2px solid var(--retire-primary);
  outline-offset: 2px;
}

@media (max-width: 1100px) {
  .span-4,
  .span-6,
  .span-8 {
    grid-column: span 12;
  }
}
</style>
