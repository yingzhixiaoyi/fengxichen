<script setup lang="ts">
/**
 * 统一照片槽位：有图显示照片，无图显示占位。
 * 全站人物列表/卡片都用这一组件，后面接上传只改这里。
 */
defineProps<{
  /** 照片 URL；空则占位 */
  src?: string | null
  /** 姓名，用于占位字与 alt */
  name: string
  /** 世次，占位辅助信息 */
  generation?: number
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <div class="photo-slot" :class="`photo-slot--${size ?? 'md'}`" :title="name">
    <img
      v-if="src"
      class="photo-slot__img"
      :src="src"
      :alt="name"
      loading="lazy"
    />
    <div v-else class="photo-slot__placeholder" aria-hidden="true">
      <span class="photo-slot__char">{{ name.slice(0, 1) || '陈' }}</span>
      <span v-if="generation" class="photo-slot__gen">{{ generation }}世</span>
    </div>
  </div>
</template>

<style scoped>
.photo-slot {
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 50%;
  background: #e8e0d4;
  color: #6b5a45;
  display: grid;
  place-items: center;
}
.photo-slot--sm {
  width: 28px;
  height: 28px;
  font-size: 12px;
}
.photo-slot--md {
  width: 56px;
  height: 56px;
  font-size: 18px;
}
.photo-slot--lg {
  width: 96px;
  height: 96px;
  font-size: 28px;
}
.photo-slot__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.photo-slot__placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  gap: 8px;
  background: linear-gradient(145deg, #f3ebe0, #d9cbb8);
}
.photo-slot__char {
  font-weight: 600;
  line-height: 1;
}
.photo-slot__gen {
  font-size: 0.55em;
  opacity: 0.75;
  line-height: 1;
}
.photo-slot--sm .photo-slot__gen {
  display: none;
}
</style>
