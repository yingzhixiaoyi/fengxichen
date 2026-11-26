<script setup lang="ts">
/**
 * 搜索框：按姓名 / 字辈 / 行传 / 房系 / 嘱托检索
 */
const model = defineModel<string>({ default: '' })
</script>

<template>
  <label class="search-bar">
    <span class="search-bar__icon" aria-hidden="true">⌕</span>
    <input
      v-model="model"
      type="search"
      class="search-bar__input"
      placeholder="搜索姓名、字辈、行传、房系…"
      autocomplete="off"
    />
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
  gap: 8px;
  background: #fff;
  border: 1px solid #e0d3c2;
  border-radius: 10px;
  padding: 8px 12px;
}
.search-bar__icon {
  color: #9a8570;
}
.search-bar__input {
  flex: 1;
  border: 0;
  outline: none;
  font-size: 14px;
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
