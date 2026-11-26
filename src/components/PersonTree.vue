<script setup lang="ts">
import type { PersonTreeNode } from '../types/genealogy'
import PersonTreeNodeView from './PersonTreeNode.vue'

defineProps<{
  roots: PersonTreeNode[]
  selectedId: string | null
  expandIds: Set<string>
}>()

defineEmits<{
  select: [id: string]
}>()
</script>

<template>
  <div class="person-tree-scroller">
    <ul class="person-tree">
      <PersonTreeNodeView
        v-for="node in roots"
        :key="node.person.id"
        :node="node"
        :selected-id="selectedId"
        :expand-ids="expandIds"
        :depth="0"
        @select="$emit('select', $event)"
      />
    </ul>
  </div>
</template>

<style scoped>
/* 深层展开后树变宽，在此横向滚动，不挤扁姓名 */
.person-tree-scroller {
  overflow-x: auto;
  overflow-y: visible;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
  /* 贴齐主栏边缘，滚动时两侧仍有呼吸边距 */
  margin: 0 -6px;
  padding: 0 6px 8px;
}
.person-tree {
  /* inline-block + 子级 max-content，深层缩进才能把滚动宽度撑开 */
  display: inline-block;
  vertical-align: top;
  min-width: 100%;
  margin: 0;
  padding: 0 24px 0 0;
  list-style: none;
}
</style>
