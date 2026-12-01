<template>
  <!-- ElConfigProvider 承接原 app.use(ElementPlus) 的全局配置：语言与组件尺寸 -->
  <el-config-provider :locale="zhCn">
    <router-view />
    <!-- 框架调节悬浮窗：浮在页面之上，拖动标题栏避让内容，调节即时生效 -->
    <FloatingSettings />
  </el-config-provider>
</template>

<script setup>
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import FloatingSettings from '@/components/FrameworkSettings/FloatingSettings.vue'
</script>
