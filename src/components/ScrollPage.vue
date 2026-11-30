<script setup lang="ts">
import { onActivated, ref } from 'vue'

defineProps<{ label: string }>()

const scrollRegion = ref<HTMLDivElement | null>(null)

onActivated(() => {
  if (scrollRegion.value) scrollRegion.value.scrollTop = 0
})
</script>

<template>
  <div class="scroll-page">
    <div class="scroll-page__head">
      <slot name="header" />
    </div>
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
