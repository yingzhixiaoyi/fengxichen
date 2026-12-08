<script setup lang="ts">
/**
 * 全局 Toast 视图：读取 `useToast` 单例状态，Teleport 到 body 以盖过底栏。
 */
import { useToast } from '../composables/useToast'

/** 当前提示文案与可见性（模块级单例）。 */
const { message, visible } = useToast()
</script>

<template>
  <!-- 用途：挂到 body，避免被底栏裁切；内容：短暂提示条 -->
  <Teleport to="body">
    <transition name="toast-fade">
      <!-- 用途：提示正文；内容：message -->
      <div v-if="visible" class="app-toast" role="status">{{ message }}</div>
    </transition>
  </Teleport>
</template>

<style scoped>
.app-toast {
  position: fixed;
  left: 50%;
  bottom: calc(72px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 1000;
  max-width: min(80vw, 320px);
  padding: 10px 16px;
  border-radius: 10px;
  background: rgba(44, 36, 24, 0.92);
  color: #f7f1e8;
  font-size: calc(14px * var(--fx-font-scale));
  text-align: center;
  pointer-events: none;
}
@media (min-width: 901px) {
  .app-toast {
    bottom: 32px;
  }
}
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(6px);
}
</style>
