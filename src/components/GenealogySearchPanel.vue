<script setup lang="ts">
/**
 * 族谱搜索命中列表（最多展示 80 条）。
 * 使用场景：GenealogyPage 关键词非空时替换工作区。
 */
import type { Person } from '../type'
import { displayFamilyName } from '../utils/displayName'
import PhotoSlot from './PhotoSlot.vue'

defineProps<{
  hits: Person[]
}>()

defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <!-- 用途：搜索结果面板；内容：命中计数与人物行 -->
  <div class="search-panel">
    <!-- 用途：命中计数文案 -->
    <p class="search-panel__count">找到 {{ hits.length }} 人</p>
    <!-- 用途：命中列表；内容：头像 + 谱名 + 房系 -->
    <ul class="search-panel__list">
      <!-- 用途：单条命中；点击 emit select 定位到树 -->
      <li
        v-for="p in hits.slice(0, 80)"
        :key="p.id"
        class="search-panel__item"
        @click="$emit('select', p.id)"
      >
        <PhotoSlot :src="p.photo" :name="p.name" :generation="p.generation" size="sm" />
        <div>
          <div class="search-panel__name">{{ p.caption || p.name }}</div>
          <div class="search-panel__sub">{{ displayFamilyName(p.familyName) }}</div>
        </div>
      </li>
    </ul>
    <!-- 用途：截断提示；命中超过 80 时显示 -->
    <p v-if="hits.length > 80" class="search-panel__more">仅显示前 80 条，请缩小关键词</p>
  </div>
</template>

<!-- 【补充说明】列表 hover/滚动行为用 scoped CSS；避免 CSS gap。 -->
<style scoped>
.search-panel {
  flex: 1;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 12px 20px 40px;
}
.search-panel__count {
  margin: 0 0 10px;
  color: #7a654c;
  font-size: calc(13px * var(--fx-font-scale));
}
.search-panel__list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-width: 720px;
}
.search-panel__list > * + * {
  margin-top: 6px;
}
.search-panel__item {
  display: flex;
  align-items: center;
  padding: 8px 10px;
  border-radius: 8px;
  background: #fffaf3;
  border: 1px solid #eadfce;
  cursor: pointer;
}
.search-panel__item > * + * {
  margin-left: 10px;
}
.search-panel__item:hover {
  background: #f3ebe0;
}
.search-panel__name {
  font-size: calc(14px * var(--fx-font-scale));
}
.search-panel__sub {
  font-size: calc(12px * var(--fx-font-scale));
  color: #8a7760;
}
.search-panel__more {
  color: #8a7760;
  font-size: calc(13px * var(--fx-font-scale));
}
</style>
