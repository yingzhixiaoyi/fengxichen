<script setup lang="ts">
/**
 * 应用壳：底栏/侧栏 Tab + KeepAlive 页面区 + 全局 Toast。
 * 形态：mobile-tab（窄屏底栏，宽屏左侧栏）。
 */
import { computed, ref, watch } from 'vue'
import AppTabBar, { type AppTab } from './components/AppTabBar.vue'
import AppToast from './components/AppToast.vue'
import HomePage from './pages/HomePage.vue'
import GenealogyPage from './pages/GenealogyPage.vue'

/** 当前 Tab；默认进首页。 */
const activeTab = ref<AppTab>('home')

/** Tab id → 页面组件映射。 */
const pageMap = {
  home: HomePage,
  genealogy: GenealogyPage,
} as const

/** 当前应渲染的页面组件。 */
const currentPage = computed(() => pageMap[activeTab.value])

/** 切 Tab 时把主区域滚回顶部，避免保留上一页滚动位置。 */
watch(activeTab, () => {
  const pane = document.querySelector('.app-main')
  if (pane) pane.scrollTop = 0
})
</script>

<template>
  <!-- 用途：全屏应用壳；内容：导航 + 主区 + Toast -->
  <div class="app-shell">
    <!-- 用途：主导航；内容：首页 / 族谱 -->
    <AppTabBar v-model="activeTab" />

    <!-- 用途：页面主区；内容：KeepAlive 缓存的当前 Tab 页 -->
    <main class="app-main app-main--fill">
      <KeepAlive>
        <component :is="currentPage" :key="activeTab" />
      </KeepAlive>
    </main>

    <!-- 用途：全局轻提示挂载点；内容：useToast 文案 -->
    <AppToast />
  </div>
</template>

<style scoped>
.app-shell {
  height: 100vh;
  height: 100dvh;
  max-height: 100vh;
  max-height: 100dvh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f7f1e8;
  color: #2c2418;
}
.app-main {
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}
.app-main--fill {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

@media (min-width: 901px) {
  .app-shell {
    flex-direction: row;
  }
}
</style>
