<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppTabBar, { type AppTab } from './components/AppTabBar.vue'
import AppToast from './components/AppToast.vue'
import HomePage from './pages/HomePage.vue'
import VotePage from './pages/VotePage.vue'
import GenealogyPage from './pages/GenealogyPage.vue'
import MePage from './pages/MePage.vue'

const activeTab = ref<AppTab>('home')

const pageMap = {
  home: HomePage,
  vote: VotePage,
  genealogy: GenealogyPage,
  me: MePage,
} as const

const currentPage = computed(() => pageMap[activeTab.value])

watch(activeTab, () => {
  const pane = document.querySelector('.app-main')
  if (pane) pane.scrollTop = 0
})
</script>

<template>
  <div class="app-shell">
    <AppTabBar v-model="activeTab" />

    <main class="app-main" :class="{ 'app-main--fill': activeTab === 'genealogy' }">
      <KeepAlive>
        <component :is="currentPage" :key="activeTab" />
      </KeepAlive>
    </main>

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
  overflow: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  /* 手机：为底部 fixed 导航留空 */
  padding-bottom: calc(56px + env(safe-area-inset-bottom, 0px));
}
.app-main--fill {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: calc(56px + env(safe-area-inset-bottom, 0px));
}

@media (min-width: 901px) {
  .app-shell {
    flex-direction: row;
  }
  .app-main,
  .app-main--fill {
    padding-bottom: 0;
  }
}
</style>
