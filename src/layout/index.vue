<template>
  <div class="app-wrapper">
    <!-- 去掉左侧树状导航：改为顶部 LOGO + 平台名称，导航入口统一由工作台卡片承担 -->
    <Navbar />
    <div class="main-container">
      <AppMain />
    </div>
  </div>
</template>

<script setup>
import Navbar from './components/Navbar.vue'
import AppMain from './components/AppMain.vue'
</script>

<style scoped>
.app-wrapper {
  display: flex; flex-direction: column;
  height: 100vh; width: 100%;
  background: var(--retire-bg);
  overflow: hidden;
}
.main-container {
  flex: 1; min-height: 0;
  display: flex; flex-direction: column;
  overflow: hidden;
}
</style>
