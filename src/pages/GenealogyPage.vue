<script setup lang="ts">
/**
 * 族谱主页：顶栏搜索 + 树/列表工作区 + 人物详情。
 * 使用场景：AppTabBar「族谱」Tab；状态与交互见 `useGenealogyWorkspace`。
 */
import PersonTree from '../components/PersonTree.vue'
import PersonGenerationList from '../components/PersonGenerationList.vue'
import PersonCard from '../components/PersonCard.vue'
import FamilySwitcher from '../components/FamilySwitcher.vue'
import GenealogySearchPanel from '../components/GenealogySearchPanel.vue'
import GenealogyViewBar from '../components/GenealogyViewBar.vue'
import GenealogyTopBar from '../components/GenealogyTopBar.vue'
import GenealogyLoadState from '../components/GenealogyLoadState.vue'
import { useGenealogyWorkspace } from '../composables/useGenealogyWorkspace'
import { displayFamilyName } from '../utils/displayName'

/** Vite BASE_URL，拼品牌图相对路径。 */
const assetBase = import.meta.env.BASE_URL || './'
/** 顶栏品牌图 URL（相对 base，兼容微信 WebView）。 */
const logoUrl = `${assetBase}brand-icon.jpg`

/** 工作区状态与视图切换（声明备注见 composable 内各项）。 */
const {
  data,
  loading,
  loadError,
  loadProgress,
  load,
  peopleById,
  activeFamilyId,
  selectedId,
  keyword,
  expandIds,
  familySheetOpen,
  viewMode,
  generationFilter,
  activeFamilyName,
  listFamilyId,
  treeRoots,
  selectedPerson,
  searchHits,
  showInTree,
  showTree,
  showList,
  showLatest,
  selectListPerson,
  returnToList,
  bindWorkspace,
  bindMainPane,
  bindPersonCard,
} = useGenealogyWorkspace()
</script>

<template>
  <!-- 用途：族谱页根容器；内容：顶栏、加载态、搜索/树/列表工作区 -->
  <div class="genealogy-page">
    <!-- 用途：品牌顶栏 + 搜索 -->
    <GenealogyTopBar
      v-model="keyword"
      :logo-url="logoUrl"
      :title="data?.meta?.title ?? '峰溪陈氏族谱'"
      :person-count="data?.meta?.personCount"
    />

    <!-- 用途：加载中 / 失败态 -->
    <GenealogyLoadState
      v-if="loading || loadError"
      :loading="loading"
      :load-error="loadError"
      :load-progress="loadProgress"
      @retry="load"
    />

    <template v-else-if="data">
      <!-- 用途：搜索命中面板；内容：命中人物列表，点击定位到树 -->
      <GenealogySearchPanel
        v-if="keyword.trim()"
        :hits="searchHits"
        @select="showInTree"
      />

      <!-- 用途：树/列表切换条；内容：视图模式与「最新一代」快捷入口 -->
      <GenealogyViewBar
        v-if="!keyword.trim()"
        :view-mode="viewMode"
        :active-family-name="activeFamilyName"
        :active-family-id="activeFamilyId"
        @show-tree="showTree"
        @show-list="showList"
        @show-latest="showLatest"
      />

      <!-- 用途：主工作区；内容：房系导航、树/列表、人物详情 -->
      <div
        v-show="!keyword.trim()"
        :ref="bindWorkspace"
        class="workspace"
        :class="{ 'workspace--list': viewMode === 'list' }"
      >
        <!-- 用途：手机房系切换器；内容：当前房 + 底部选择 sheet -->
        <FamilySwitcher
          v-if="viewMode === 'tree'"
          v-model="activeFamilyId"
          v-model:open="familySheetOpen"
          class="family-switcher-mobile"
          :families="data.families"
        />

        <!-- 用途：PC 房系侧栏；内容：各房名称与人数 -->
        <nav v-if="viewMode === 'tree'" class="family-nav" aria-label="房系">
          <!-- 用途：单个房系入口；内容：房名与人数 -->
          <button
            v-for="f in data.families"
            :key="f.id"
            type="button"
            class="family-nav__item"
            :class="{ 'is-active': f.id === activeFamilyId }"
            @click="activeFamilyId = f.id"
          >
            <span class="family-nav__name">{{ displayFamilyName(f.name) }}</span>
            <span class="family-nav__count">{{ f.personCount }}</span>
          </button>
        </nav>

        <!-- 用途：中间主面板；内容：世系树或世次列表 -->
        <main :ref="bindMainPane" class="main-pane">
          <!-- 用途：可折叠世系树；内容：当前房系人物节点 -->
          <PersonTree
            v-show="viewMode === 'tree'"
            :roots="treeRoots"
            :selected-id="selectedId"
            :expand-ids="expandIds"
            @select="showInTree"
          />
          <!-- 用途：缓存世次列表；内容：筛选后的世代分组 -->
          <KeepAlive>
            <PersonGenerationList
              v-if="viewMode === 'list'"
              v-model:family-id="listFamilyId"
              v-model:generation="generationFilter"
              :families="data.families"
              :people="data.people"
              :people-by-id="peopleById"
              :selected-id="selectedId"
              @select="selectListPerson"
            />
          </KeepAlive>
        </main>

        <!-- 用途：人物详情面板；内容：行传、亲属、嘱托；列表模式带操作按钮 -->
        <PersonCard
          :ref="bindPersonCard"
          :person="selectedPerson"
          :people-by-id="peopleById"
          class="detail-pane"
          tabindex="-1"
          aria-label="人物资料"
        >
          <template v-if="viewMode === 'list' && selectedPerson" #actions>
            <!-- 用途：从列表跳到树定位；内容：选中人 id -->
            <button type="button" class="detail-action" @click="showInTree(selectedPerson.id)">
              在世系树中查看
            </button>
            <!-- 用途：关闭详情焦点并回到列表项 -->
            <button type="button" class="detail-action detail-action--back" @click="returnToList">
              返回列表
            </button>
          </template>
        </PersonCard>
      </div>
    </template>
  </div>
</template>

<!--
  【补充说明】三栏 grid / 手机纵向工作区切换，utility 难完整表达，故保留 scoped CSS。
  兄弟间距不用 CSS gap（chrome61），改用相邻兄弟 margin。
-->
<style scoped>
.genealogy-page {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.detail-action {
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
.detail-action:hover {
  background: #f3ebe0;
}
.detail-action--back {
  display: none;
}
.workspace {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(220px, 300px) minmax(280px, 1fr) minmax(280px, 360px);
  overflow: hidden;
}
.workspace--list {
  grid-template-columns: minmax(0, 1fr) minmax(280px, 360px);
}
.family-switcher-mobile {
  display: none;
}
.family-nav {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  border-right: 1px solid #e6d9c8;
  background: #f3ebe0;
  padding: 10px;
  display: flex;
  flex-direction: column;
}
.family-nav > * + * {
  margin-top: 6px;
}
.family-nav__item {
  text-align: left;
  border: 0;
  background: transparent;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  color: inherit;
}
.family-nav__item > * + * {
  margin-left: 8px;
}
.family-nav__item:hover {
  background: #ebe0d0;
}
.family-nav__item.is-active {
  background: #e0d0b8;
}
.family-nav__name {
  flex: 1;
  min-width: 0;
  font-size: calc(13px * var(--fx-font-scale));
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.family-nav__count {
  flex-shrink: 0;
  font-size: calc(11px * var(--fx-font-scale));
  color: #7a654c;
  background: #fffaf3;
  border-radius: 999px;
  padding: 1px 7px;
}
.main-pane {
  min-height: 0;
  min-width: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 12px 14px 40px;
  background: #faf6f0;
}
.detail-pane {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}
@media (max-width: 900px) {
  .workspace {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow: auto;
  }
  .family-switcher-mobile {
    display: block;
    flex-shrink: 0;
  }
  .family-nav {
    display: none;
  }
  .main-pane {
    flex: none;
    min-height: 50vh;
    max-height: none;
    overflow: visible;
    padding-left: 12px;
    padding-right: 12px;
  }
  .detail-pane {
    flex: none;
    min-height: 40vh;
    overflow: visible;
    border-top: 1px solid #e6d9c8;
  }
  .detail-action--back {
    display: inline-block;
  }
}
</style>
