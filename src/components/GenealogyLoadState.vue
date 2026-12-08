<script setup lang="ts">
/**
 * 族谱加载中 / 失败态。
 * 使用场景：GenealogyPage 在 data 就绪前展示。
 */
defineProps<{
  loading: boolean
  loadError: string | null
  loadProgress: string
}>()

defineEmits<{
  retry: []
}>()
</script>

<template>
  <!-- 用途：加载中状态；内容：进度文案 -->
  <div v-if="loading" class="state">
    <p>正在加载族谱数据…</p>
    <p class="state__progress">{{ loadProgress }}</p>
  </div>
  <!-- 用途：加载失败；内容：错误信息与重试 -->
  <div v-else-if="loadError" class="state state--error">
    <p>{{ loadError }}</p>
    <button type="button" class="state__retry" @click="$emit('retry')">重试</button>
  </div>
</template>

<style scoped>
.state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 20px;
  text-align: center;
  color: #5c4a36;
  font-size: calc(15px * var(--fx-font-scale));
}
.state > * + * {
  margin-top: 8px;
}
.state__progress {
  margin: 0;
  font-size: calc(13px * var(--fx-font-scale));
  color: #8a7760;
}
.state--error {
  color: #a33;
}
.state--error > * + * {
  margin-top: 12px;
}
.state__retry {
  border: 0;
  border-radius: 8px;
  padding: 8px 16px;
  background: #6b542e;
  color: #fff;
  cursor: pointer;
}
</style>
