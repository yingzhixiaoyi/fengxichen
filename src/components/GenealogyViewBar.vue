<script setup lang="ts">
/**
 * 族谱视图切换条：世系树 / 世次列表 + 最新一代快捷入口。
 */
defineProps<{
  viewMode: 'tree' | 'list'
  activeFamilyName: string
  activeFamilyId: string
}>()

defineEmits<{
  showTree: []
  showList: []
  showLatest: [scope: 'family' | 'all']
}>()
</script>

<template>
  <!-- 用途：树/列表切换与最新一代快捷入口 -->
  <div class="view-bar">
    <!-- 用途：展示模式切换组；内容：世系树 / 世次列表 -->
    <div class="view-bar__switch" role="group" aria-label="展示模式">
      <button type="button" :aria-pressed="viewMode === 'tree'" @click="$emit('showTree')">
        世系树
      </button>
      <button type="button" :aria-pressed="viewMode === 'list'" @click="$emit('showList')">
        世次列表
      </button>
    </div>
    <!-- 用途：最新一代快捷入口；内容：本房 / 全族 -->
    <div class="view-bar__shortcuts" role="group" aria-label="快速查看最新一代">
      <button
        type="button"
        :title="activeFamilyName"
        :disabled="!activeFamilyId"
        @click="$emit('showLatest', 'family')"
      >
        本房最新一代
      </button>
      <button type="button" @click="$emit('showLatest', 'all')">全族最新一代</button>
    </div>
  </div>
</template>

<!-- 【补充说明】按钮组布局与按压态保留 scoped CSS；不用 CSS gap。 -->
<style scoped>
.view-bar {
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  border-bottom: 1px solid #e6d9c8;
  background: #fffaf3;
}
.view-bar > * + * {
  margin-left: 14px;
  margin-top: 8px;
}
.view-bar__switch,
.view-bar__shortcuts {
  display: flex;
}
.view-bar__switch > * + *,
.view-bar__shortcuts > * + * {
  margin-left: 6px;
}
.view-bar button {
  padding: 6px 10px;
  min-height: 34px;
  border: 1px solid #e0d3c2;
  border-radius: 8px;
  background: #fffaf3;
  color: #6b542e;
  font-size: calc(13px * var(--fx-font-scale));
  white-space: nowrap;
  cursor: pointer;
}
.view-bar button:hover {
  background: #f3ebe0;
}
.view-bar button[aria-pressed='true'] {
  background: #e8dcc8;
  border-color: #cbb896;
  color: #3d2e18;
  font-weight: 600;
}
.view-bar button:disabled {
  opacity: 0.55;
  cursor: default;
}
</style>
