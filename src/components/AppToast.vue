<script setup lang="ts">
import { useToast } from '../composables/useToast'

const { message, visible } = useToast()
</script>

<template>
  <Teleport to="body">
    <transition name="toast-fade">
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
  font-size: 14px;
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
