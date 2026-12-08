<script setup lang="ts">
/**
 * 世系树根列表：横向可滚，深层缩进不挤扁姓名。
 */
import type { PersonTreeNode } from '../type'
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
  <!-- 用途：树横向滚动容器；内容：根节点递归列表 -->
  <div class="person-tree-scroller">
    <!-- 用途：树根 ul；内容：各 PersonTreeNode -->
    <ul class="person-tree">
      <!-- 用途：单个根分支；内容：人物行与子树 -->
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
