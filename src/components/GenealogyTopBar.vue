<script setup lang="ts">
/**
 * 族谱顶栏：品牌标题 + 搜索框。
 * 使用场景：GenealogyPage 页头。
 */
import SearchBar from './SearchBar.vue'

defineProps<{
  logoUrl: string
  title: string
  personCount?: number
}>()

/** 搜索关键词（v-model 到页面 keyword）。 */
const keyword = defineModel<string>({ default: '' })
</script>

<template>
  <!-- 用途：页头；内容：品牌、标题与搜索框 -->
  <header class="topbar">
    <!-- 用途：品牌区；内容：图标与谱名统计 -->
    <div class="topbar__brand">
      <img class="topbar__logo" :src="logoUrl" width="62" height="62" alt="义门陈 · 峰溪陈" />
      <div class="topbar__titles">
        <h1>{{ title }}</h1>
        <p v-if="personCount != null">峰溪陈 · 暂计 {{ personCount }} 人</p>
      </div>
    </div>
    <!-- 用途：顶栏搜索；内容：姓名/字辈/行传等关键词 -->
    <SearchBar v-model="keyword" class="topbar__search" />
  </header>
</template>

<!-- 【补充说明】sticky 顶栏与换行间距需 scoped；禁用 CSS gap。 -->
<style scoped>
.topbar {
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e6d9c8;
  background: #fffaf3;
  z-index: 2;
}
.topbar > * + * {
  margin-left: 20px;
  margin-top: 12px;
}
.topbar__brand {
  display: flex;
  align-items: center;
  min-width: 0;
}
.topbar__brand > * + * {
  margin-left: 12px;
}
.topbar__logo {
  flex-shrink: 0;
  width: 62px;
  height: 62px;
  box-shadow: 0 0 0 1px #e0d3c2;
}
.topbar__titles {
  min-width: 0;
}
.topbar__brand h1 {
  margin: 0;
  font-size: calc(18px * var(--fx-font-scale));
  font-weight: 700;
}
.topbar__brand p {
  margin: 4px 0 0;
  font-size: calc(12px * var(--fx-font-scale));
  color: #8a7760;
}
.topbar__search {
  flex: 1;
  min-width: 220px;
  max-width: 420px;
}
@media (max-width: 900px) {
  .topbar {
    padding: 12px 14px;
    position: sticky;
    top: 0;
  }
  .topbar > * + * {
    margin-left: 0;
  }
  .topbar__search {
    max-width: none;
    width: 100%;
  }
}
</style>
