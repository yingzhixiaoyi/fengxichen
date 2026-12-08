<script setup lang="ts">
/**
 * 首页事件详情：完整正文 + 返回列表。
 * 使用场景：HomePage 点击热点/往期条目后替换列表区。
 */
import type { HomeEvent } from '../mock/home'

defineProps<{
  event: HomeEvent
}>()

defineEmits<{
  back: []
}>()
</script>

<template>
  <!-- 用途：事件详情页；内容：返回、标签日期、标题与全文 -->
  <article class="event-detail">
    <!-- 用途：返回列表 -->
    <button type="button" class="event-detail__back" @click="$emit('back')">← 返回</button>
    <!-- 用途：元信息；内容：标签与日期 -->
    <div class="event-detail__meta">
      <span class="event-detail__tag">{{ event.tag }}</span>
      <time>{{ event.date }}</time>
    </div>
    <!-- 用途：事件标题 -->
    <h2 class="event-detail__title">{{ event.title }}</h2>
    <!-- 用途：完整正文；保留换行 -->
    <div class="event-detail__body">{{ event.summary }}</div>
  </article>
</template>

<style scoped>
.event-detail {
  padding-bottom: 28px;
}
.event-detail__back {
  border: 0;
  background: transparent;
  padding: 0;
  margin: 0 0 16px;
  color: #6b542e;
  font-size: calc(14px * var(--fx-font-scale));
  cursor: pointer;
}
.event-detail__back:active {
  color: #3d2e18;
}
.event-detail__meta {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-size: calc(12px * var(--fx-font-scale));
  color: #8a7760;
}
.event-detail__meta > * + * {
  margin-left: 8px;
}
.event-detail__tag {
  color: #6b542e;
  letter-spacing: 0.04em;
}
.event-detail__title {
  margin: 0 0 14px;
  font-size: calc(20px * var(--fx-font-scale));
  font-weight: 700;
  line-height: 1.35;
  color: #2c2418;
}
.event-detail__body {
  margin: 0;
  font-size: calc(15px * var(--fx-font-scale));
  line-height: 1.75;
  color: #3a2f22;
  white-space: pre-line;
}
</style>
