<script setup lang="ts">
/**
 * 搜索框：按姓名 / 字辈 / 行传 / 房系 / 嘱托检索
 */
const model = defineModel<string>({ default: '' })
</script>

<template>
  <!-- 用途：族谱顶栏搜索框；内容：图标、输入、清除 -->
  <label class="search-bar">
    <!-- 用途：装饰性搜索图标 -->
    <span class="search-bar__icon" aria-hidden="true">⌕</span>
    <!-- 用途：关键词输入；内容：v-model 绑定 keyword -->
    <input
      v-model="model"
      type="search"
      class="search-bar__input"
      placeholder="搜索姓名、字辈、行传、房系…"
      autocomplete="off"
    />
    <!-- 用途：清空关键词；有内容时才显示 -->
    <button
      v-if="model"
      type="button"
      class="search-bar__clear"
      aria-label="清除"
      @click="model = ''"
    >
      ×
    </button>
  </label>
</template>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  background: #fff;
  border: 1px solid #e0d3c2;
  border-radius: 10px;
  padding: 8px 12px;
}
.search-bar > * + * {
  margin-left: 8px;
}
.search-bar__icon {
  color: #9a8570;
}
.search-bar__input {
  flex: 1;
  border: 0;
  outline: none;
  font-size: calc(14px * var(--fx-font-scale));
  background: transparent;
  color: #2c2418;
}
.search-bar__clear {
  border: 0;
  background: #efe6d8;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  cursor: pointer;
  color: #6b5a45;
}
</style>
