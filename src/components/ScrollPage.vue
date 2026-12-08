<script setup lang="ts">
/**
 * 可滚动页面壳：固定头槽 + 内部滚动区。
 * 使用场景：HomePage；KeepAlive 重新激活时滚回顶部。
 */
import { onActivated, ref } from 'vue'

defineProps<{ label: string }>()

/** 滚动容器 DOM，供 onActivated 复位。 */
const scrollRegion = ref<HTMLDivElement | null>(null)

onActivated(() => {
  if (scrollRegion.value) scrollRegion.value.scrollTop = 0
})
</script>

<template>
  <!-- 用途：首页类页面布局；内容：header 槽 + 可滚动正文 -->
  <div class="scroll-page">
    <!-- 用途：页头槽位；内容：调用方传入的 header -->
    <div class="scroll-page__head">
      <slot name="header" />
    </div>
    <!-- 用途：主滚动区；内容：默认插槽正文 -->
    <div ref="scrollRegion" class="scroll-page__body" role="region" :aria-label="label" tabindex="0">
      <div class="scroll-page__content">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.scroll-page {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}
.scroll-page__head,
.scroll-page__content {
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
}
.scroll-page__head {
  flex-shrink: 0;
  padding: 16px 16px 8px;
}
.scroll-page__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  -webkit-overflow-scrolling: touch;
}
.scroll-page__content {
  padding: 6px 16px 28px;
}
</style>
