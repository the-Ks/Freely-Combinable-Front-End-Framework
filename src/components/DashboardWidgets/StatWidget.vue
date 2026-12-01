<template>
  <div class="stat-grid">
    <div v-for="item in stats" :key="item.title" class="stat-card" :class="`tone-${item.tone}`">
      <div class="stat-title">{{ item.title }}</div>
      <div class="stat-value">{{ item.value }}</div>
      <div class="stat-extra">{{ item.extra }}</div>
    </div>
  </div>
</template>

<script setup>
const stats = [
  { title: '在职员工', value: '254', extra: '本月新入职 18 人', tone: 1 },
  { title: '待办事项', value: '12', extra: '其中 3 条已逾期', tone: 2 },
  { title: '考勤达标率', value: '98.4%', extra: '较上期 +1.1%', tone: 3 },
  { title: '本月公告', value: '8', extra: '2 条待您查阅', tone: 4 }
]
</script>

<style scoped>
.stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
.stat-card { min-height: 88px; }
</style>
