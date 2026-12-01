<template>
  <div class="skeleton" aria-hidden="true">
    <slot />
  </div>
</template>

<script setup>
defineOptions({ name: 'SkeletonBase' })
</script>

<style scoped>
/* 骨架占位：主题变量驱动，明暗自动适配；shimmer 用 transform 移动，
   避免 opacity 动画在低端机上触发重绘 */
.skeleton {
  position: relative;
  overflow: hidden;
}
.skeleton::after {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--retire-skeleton-sheen) 50%,
    transparent 100%
  );
  animation: skeleton-sheen 1.4s infinite;
}
@keyframes skeleton-sheen {
  100% {
    transform: translateX(100%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .skeleton::after {
    animation: none;
  }
}
</style>
