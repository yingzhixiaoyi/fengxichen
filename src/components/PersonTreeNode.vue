<script setup lang="ts">
/**
 * 世系树递归节点：折叠、选中、祖先强制展开。
 */
import { computed, ref, watch } from 'vue'
import type { PersonTreeNode } from '../type'
import PhotoSlot from './PhotoSlot.vue'
import { displayPersonAlias } from '../utils/displayName'

const props = defineProps<{
  node: PersonTreeNode
  selectedId: string | null
  /** 强制展开到该路径上的节点 */
  expandIds: Set<string>
  depth?: number
}>()

const emit = defineEmits<{
  select: [id: string]
}>()

/** 当前缩进深度（根为 0）。 */
const depth = computed(() => props.depth ?? 0)

/** 子树是否展开；根或 expandIds 命中时默认开。 */
const open = ref(depth.value === 0 || props.expandIds.has(props.node.person.id))

watch(
  () => props.expandIds,
  (ids) => {
    if (ids.has(props.node.person.id)) open.value = true
  },
  { deep: true },
)

/** 用途：是否有子节点（决定折叠按钮与子列表）。 */
const hasChildren = () => props.node.children.length > 0

/** 【原有备注】谱名后用括号标注字或小名。 */
const displayCaption = computed(() => {
  const base = props.node.person.caption || props.node.person.name
  const alias = displayPersonAlias(props.node.person)
  return alias ? `${base}（${alias}）` : base
})
</script>

<template>
  <!-- 用途：单个树节点；内容：行 + 可选子树 -->
  <li class="tree-node" :data-id="node.person.id" :data-depth="depth">
    <!-- 用途：可选中的人物行；内容：折叠钮、头像、谱名、子女数 -->
    <div
      class="tree-node__row"
      :class="{ 'is-selected': selectedId === node.person.id }"
      @click="emit('select', node.person.id)"
    >
      <button
        v-if="hasChildren()"
        type="button"
        class="tree-node__toggle"
        :aria-expanded="open"
        @click.stop="open = !open"
      >
        {{ open ? '▾' : '▸' }}
      </button>
      <span v-else class="tree-node__toggle tree-node__toggle--leaf" aria-hidden="true" />
      <PhotoSlot
        :src="node.person.photo"
        :name="node.person.name"
        :generation="node.person.generation"
        size="sm"
      />
      <div class="tree-node__text">
        <span class="tree-node__name">{{ displayCaption }}</span>
        <span v-if="node.person.alias" class="tree-node__alias">{{ node.person.alias }}</span>
      </div>
      <span v-if="hasChildren()" class="tree-node__count">{{ node.children.length }}</span>
    </div>
    <!-- 用途：子节点列表；展开且有子时渲染 -->
    <ul v-if="hasChildren() && open" class="tree-node__children">
      <PersonTreeNode
        v-for="child in node.children"
        :key="child.person.id"
        :node="child"
        :selected-id="selectedId"
        :expand-ids="expandIds"
        :depth="depth + 1"
        @select="emit('select', $event)"
      />
    </ul>
  </li>
</template>

<style scoped>
.tree-node {
  list-style: none;
  position: relative;
  width: max-content;
  min-width: 100%;
}

.tree-node__row {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  width: max-content;
  min-width: 220px;
  padding: 7px 10px;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.15s;
}
.tree-node__row > * + * {
  margin-left: 8px;
}
.tree-node__row:hover {
  background: #f3ebe0;
}
.tree-node__row.is-selected {
  background: #e8dcc8;
  box-shadow: inset 0 0 0 1px #cbb896;
}

.tree-node__toggle {
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: #8a7358;
  font-size: calc(11px * var(--fx-font-scale));
  line-height: 18px;
  padding: 0;
  text-align: center;
}
.tree-node__toggle--leaf {
  visibility: hidden;
}

.tree-node__text {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
}
.tree-node__text > * + * {
  margin-top: 1px;
}
.tree-node__name {
  font-size: calc(14px * var(--fx-font-scale));
  color: #2c2418;
  white-space: nowrap;
  line-height: 1.35;
}
.tree-node__alias {
  font-size: calc(11px * var(--fx-font-scale));
  color: #8a7760;
  white-space: nowrap;
  line-height: 1.3;
}
.tree-node__count {
  flex-shrink: 0;
  font-size: calc(11px * var(--fx-font-scale));
  color: #9a8570;
  background: #efe6d8;
  border-radius: 999px;
  padding: 1px 7px;
}

/*
 * 层级引导：竖轨 + 每行横短线接到节点，替代粗 margin 挤占。
 * 竖轨对齐折叠按钮中心，横线落在行中部。
 */
.tree-node__children {
  --tree-rail: #d2c2ac;
  position: relative;
  width: max-content;
  min-width: 100%;
  margin: 2px 0 0;
  padding: 0 0 0 22px;
  list-style: none;
}
.tree-node__children::before {
  content: '';
  position: absolute;
  left: 8px;
  top: 0;
  bottom: 12px;
  width: 1px;
  background: var(--tree-rail);
}
.tree-node__children > .tree-node::before {
  content: '';
  position: absolute;
  left: -14px;
  top: 20px;
  width: 14px;
  height: 1px;
  background: var(--tree-rail);
}
.tree-node__children > .tree-node:last-child::after {
  /* 盖住末节点以下的竖轨，形成 └ 效果 */
  content: '';
  position: absolute;
  left: -14px;
  top: 21px;
  bottom: 0;
  width: 3px;
  background: #faf6f0;
  z-index: 0;
}

@media (max-width: 900px) {
  .tree-node__row {
    min-width: 200px;
    padding: 8px 10px;
  }
  .tree-node__row > * + * {
    margin-left: 6px;
  }
  .tree-node__row :deep(.photo-slot--sm) {
    width: 26px;
    height: 26px;
    font-size: calc(11px * var(--fx-font-scale));
  }
  .tree-node__row :deep(.photo-slot__gen) {
    display: none;
  }
  .tree-node__children {
    padding-left: 20px;
  }
  .tree-node__children::before {
    left: 7px;
  }
  .tree-node__children > .tree-node::before {
    left: -13px;
    width: 13px;
    top: 21px;
  }
  .tree-node__children > .tree-node:last-child::after {
    left: -13px;
    top: 22px;
    background: #faf6f0;
  }
}
</style>
