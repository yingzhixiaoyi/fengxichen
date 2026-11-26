<script setup lang="ts">
/**
 * 品牌图：PC 侧栏左下角；手机页头左侧 / 「我」页底部红框区。
 */
withDefaults(
  defineProps<{
    /** corner=页头旁圆形；floor=页面下部装饰 */
    variant?: 'corner' | 'floor'
  }>(),
  { variant: 'corner' },
)

const assetBase = import.meta.env.BASE_URL || './'
const src = `${assetBase}brand-icon.jpg`.replace(/([^:]\/)\/+/g, '$1')
</script>

<template>
  <img
    class="brand-mark"
    :class="`brand-mark--${variant}`"
    :src="src"
    alt=""
    width="96"
    height="96"
    decoding="async"
  />
</template>

<style scoped>
.brand-mark {
  display: block;
  object-fit: contain;
  flex-shrink: 0;
  user-select: none;
  pointer-events: none;
}
.brand-mark--corner {
  width: 48px;
  height: 48px;
}
.brand-mark--floor {
  width: min(56vw, 220px);
  height: min(56vw, 220px);
  margin: 28px auto 8px;
}
</style>
