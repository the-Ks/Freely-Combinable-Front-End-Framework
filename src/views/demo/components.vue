<template>
  <div class="demo-page">
    <div class="page-head">
      <h2>组件示例</h2>
      <p>展示框架内置的通用能力与 Element Plus 基础组件，均跟随当前主题变量。</p>
    </div>

    <el-row :gutter="16">
      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="demo-card">
          <template #header>按钮</template>
          <el-space wrap>
            <el-button type="primary">主要按钮</el-button>
            <el-button type="success">成功</el-button>
            <el-button type="warning">警告</el-button>
            <el-button type="danger">危险</el-button>
            <el-button plain>朴素</el-button>
          </el-space>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="12">
        <el-card shadow="never" class="demo-card">
          <template #header>表单控件</template>
          <el-space direction="vertical" alignment="flex-start" style="width: 100%">
            <el-input v-model="text" placeholder="请输入内容" />
            <el-select v-model="select" placeholder="请选择" style="width: 100%">
              <el-option label="选项一" value="1" />
              <el-option label="选项二" value="2" />
            </el-select>
            <el-switch v-model="switchVal" active-text="开启" inactive-text="关闭" />
          </el-space>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="never" class="demo-card">
      <template #header>表格</template>
      <el-table :data="rows" border stripe size="small">
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="type" label="类型" />
        <el-table-column prop="desc" label="说明" />
        <el-table-column label="操作" width="120">
          <template #default>
            <el-button link type="primary">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="never" class="demo-card">
      <template #header>权限指令</template>
      <p class="hint">下方按钮受 <code>v-permission</code> 控制；演示账号拥有 <code>*:*:*</code> 权限，因此可见。</p>
      <el-button v-permission="'demo:component:add'" type="primary">有权限时可见</el-button>
    </el-card>
  </div>
</template>

<script setup>
defineOptions({ name: 'DemoComponents' })
import { ref } from 'vue'

const text = ref('')
const select = ref('')
const switchVal = ref(true)
const rows = [
  { name: 'EChart.vue', type: '组件', desc: '图表封装，跟随主题色板' },
  { name: 'FileUpload', type: '组件', desc: '图片/文件上传，可配置接口地址' },
  { name: 'permission', type: '指令', desc: '按权限码控制元素显隐' },
  { name: 'useTheme / settings', type: 'Hooks / Store', desc: '统一读写主题、布局、排版与模块编排' }
]
</script>

<style scoped>
.demo-page { padding: 4px 0 16px; }
.page-head h2 { margin: 0; font-size: 20px; color: var(--retire-text1, #1f2937); }
.page-head p { margin: 8px 0 18px; font-size: 13px; color: var(--retire-text2, #6b7280); }
.demo-card { margin-bottom: 16px; }
.hint { margin: 0 0 12px; font-size: 13px; color: var(--retire-text2, #6b7280); }
code { padding: 1px 5px; border-radius: 4px; background: rgba(34, 92, 166, .1); color: var(--retire-primary, #225ca6); }
</style>
