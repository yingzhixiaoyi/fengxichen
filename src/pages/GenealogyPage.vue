<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import SearchBar from '../components/SearchBar.vue'
import PersonTree from '../components/PersonTree.vue'
import PersonGenerationList from '../components/PersonGenerationList.vue'
import PersonCard from '../components/PersonCard.vue'
import PhotoSlot from '../components/PhotoSlot.vue'
import FamilySwitcher from '../components/FamilySwitcher.vue'
import { useGenealogy } from '../composables/useGenealogy'
import type { GenerationFilter, Person } from '../types/genealogy'
import { displayFamilyName } from '../utils/displayName'

const assetBase = import.meta.env.BASE_URL || './'
const logoUrl = `${assetBase}brand-icon.jpg`

const {
  data,
  loading,
  loadError,
  loadProgress,
  load,
  peopleById,
  treeOfFamily,
  search,
} = useGenealogy()

const activeFamilyId = ref<string>('')
const selectedId = ref<string | null>(null)
const keyword = ref('')
const expandIds = ref<Set<string>>(new Set())
const familySheetOpen = ref(false)
const viewMode = ref<'tree' | 'list'>('tree')
const allFamilies = ref(false)
const generationFilter = ref<GenerationFilter>('all')
const workspace = ref<HTMLElement | null>(null)
const mainPane = ref<HTMLElement | null>(null)
const personCard = ref<InstanceType<typeof PersonCard> | null>(null)

onMounted(load)

watch(data, (genealogy) => {
  if (!activeFamilyId.value) activeFamilyId.value = genealogy?.families[0]?.id ?? ''
}, { immediate: true })

const activeFamilyName = computed(() =>
  displayFamilyName(data.value?.families.find((family) => family.id === activeFamilyId.value)?.name ?? ''),
)

const listFamilyId = computed({
  get: () => allFamilies.value ? '' : activeFamilyId.value,
  set: (id: string) => {
    allFamilies.value = !id
    if (id) activeFamilyId.value = id
  },
})

const treeRoots = computed(() =>
  activeFamilyId.value ? treeOfFamily(activeFamilyId.value) : [],
)

const selectedPerson = computed<Person | null>(() =>
  selectedId.value ? peopleById.value.get(selectedId.value) ?? null : null,
)

const searchHits = computed(() => (keyword.value.trim() ? search(keyword.value) : []))

watch(activeFamilyId, (familyId) => {
  // 搜索跳转会先选人再切房系：此时应保留选中与祖先展开，不能清空
  if (selectedId.value) {
    const selected = peopleById.value.get(selectedId.value)
    if (selected && selected.familyId === familyId) return
  }
  selectedId.value = null
  expandIds.value = new Set()
})

function ancestorPath(person: Person): Set<string> {
  const path = new Set<string>()
  let cur: Person | undefined = person
  while (cur) {
    path.add(cur.id)
    cur = cur.parentId ? peopleById.value.get(cur.parentId) : undefined
  }
  return path
}

async function showInTree(id: string) {
  const person = peopleById.value.get(id)
  if (!person) return

  selectedId.value = id
  expandIds.value = ancestorPath(person)
  activeFamilyId.value = person.familyId
  viewMode.value = 'tree'
  keyword.value = ''
  await nextTick()

  const row = mainPane.value?.querySelector(
    `.tree-node[data-id="${CSS.escape(id)}"] > .tree-node__row`,
  )
  row?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' })
}

function showTree() {
  if (viewMode.value === 'tree') return
  if (selectedId.value) void showInTree(selectedId.value)
  else viewMode.value = 'tree'
}

async function showList() {
  viewMode.value = 'list'
  familySheetOpen.value = false
  await nextTick()
  if (mainPane.value) mainPane.value.scrollTop = 0
  if (workspace.value) workspace.value.scrollTop = 0
}

function showLatest(scope: 'family' | 'all') {
  allFamilies.value = scope === 'all'
  generationFilter.value = 'latest'
  void showList()
}

async function selectListPerson(id: string) {
  selectedId.value = id
  await nextTick()

  const card = personCard.value?.$el as HTMLElement | undefined
  if (!card) return
  card.scrollTop = 0
  if (window.matchMedia('(max-width: 900px)').matches) {
    card.focus({ preventScroll: true })
    card.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
}

function returnToList() {
  const id = selectedId.value
  const row = id && mainPane.value?.querySelector<HTMLElement>(`[data-person-id="${CSS.escape(id)}"]`)
  if (row) {
    row.focus({ preventScroll: true })
    row.scrollIntoView({ block: 'center', behavior: 'smooth' })
  } else {
    void showList()
  }
}
</script>

<template>
  <div class="genealogy-page">
    <header class="topbar">
      <div class="topbar__brand">
        <img class="topbar__logo" :src="logoUrl" width="40" height="40" alt="义门陈 · 峰溪陈" />
        <div class="topbar__titles">
          <h1>{{ data?.meta.title ?? '峰溪陈氏族谱' }}</h1>
          <p v-if="data">
            峰溪陈 · 暂计 {{ data.meta.personCount }} 人
          </p>
        </div>
      </div>
      <SearchBar v-model="keyword" class="topbar__search" />
    </header>

    <div v-if="loading" class="state">
      <p>正在加载族谱数据…</p>
      <p class="state__progress">{{ loadProgress }}</p>
    </div>
    <div v-else-if="loadError" class="state state--error">
      <p>{{ loadError }}</p>
      <button type="button" class="state__retry" @click="load">重试</button>
    </div>

    <template v-else-if="data">
      <div v-if="keyword.trim()" class="search-panel">
        <p class="search-panel__count">找到 {{ searchHits.length }} 人</p>
        <ul class="search-panel__list">
          <li
            v-for="p in searchHits.slice(0, 80)"
            :key="p.id"
            class="search-panel__item"
            @click="showInTree(p.id)"
          >
            <PhotoSlot :src="p.photo" :name="p.name" :generation="p.generation" size="sm" />
            <div>
              <div class="search-panel__name">{{ p.caption || p.name }}</div>
              <div class="search-panel__sub">{{ displayFamilyName(p.familyName) }}</div>
            </div>
          </li>
        </ul>
        <p v-if="searchHits.length > 80" class="search-panel__more">仅显示前 80 条，请缩小关键词</p>
      </div>

      <div v-if="!keyword.trim()" class="view-bar">
        <div class="view-bar__switch" role="group" aria-label="展示模式">
          <button type="button" :aria-pressed="viewMode === 'tree'" @click="showTree">世系树</button>
          <button type="button" :aria-pressed="viewMode === 'list'" @click="showList">世次列表</button>
        </div>
        <div class="view-bar__shortcuts" role="group" aria-label="快速查看最新一代">
          <button
            type="button"
            :title="activeFamilyName"
            :disabled="!activeFamilyId"
            @click="showLatest('family')"
          >
            本房最新一代
          </button>
          <button type="button" @click="showLatest('all')">全族最新一代</button>
        </div>
      </div>

      <div
        v-show="!keyword.trim()"
        ref="workspace"
        class="workspace"
        :class="{ 'workspace--list': viewMode === 'list' }"
      >
        <FamilySwitcher
          v-if="viewMode === 'tree'"
          v-model="activeFamilyId"
          v-model:open="familySheetOpen"
          class="family-switcher-mobile"
          :families="data.families"
        />

        <nav v-if="viewMode === 'tree'" class="family-nav" aria-label="房系">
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

        <main ref="mainPane" class="main-pane">
          <PersonTree
            v-show="viewMode === 'tree'"
            :roots="treeRoots"
            :selected-id="selectedId"
            :expand-ids="expandIds"
            @select="showInTree"
          />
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

        <PersonCard
          ref="personCard"
          :person="selectedPerson"
          :people-by-id="peopleById"
          class="detail-pane"
          tabindex="-1"
          aria-label="人物资料"
        >
          <template v-if="viewMode === 'list' && selectedPerson" #actions>
            <button type="button" class="detail-action" @click="showInTree(selectedPerson.id)">
              在世系树中查看
            </button>
            <button type="button" class="detail-action detail-action--back" @click="returnToList">
              返回列表
            </button>
          </template>
        </PersonCard>
      </div>
    </template>
  </div>
</template>

<style scoped>
.genealogy-page {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.topbar {
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e6d9c8;
  background: #fffaf3;
  z-index: 2;
}
.topbar__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.topbar__logo {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  box-shadow: 0 0 0 1px #e0d3c2;
}
.topbar__titles {
  min-width: 0;
}
.topbar__brand h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
.topbar__brand p {
  margin: 4px 0 0;
  font-size: 12px;
  color: #8a7760;
}
.topbar__search {
  flex: 1;
  min-width: 220px;
  max-width: 420px;
}
.state {
  flex: 1;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 8px;
  padding: 48px 20px;
  text-align: center;
  color: #5c4a36;
  font-size: 15px;
}
.state__progress {
  margin: 0;
  font-size: 13px;
  color: #8a7760;
}
.state--error {
  color: #a33;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.state__retry {
  border: 0;
  border-radius: 8px;
  padding: 8px 16px;
  background: #6b542e;
  color: #fff;
  cursor: pointer;
}
.view-bar {
  flex-shrink: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  padding: 8px 14px;
  border-bottom: 1px solid #e6d9c8;
  background: #fffaf3;
}
.view-bar__switch,
.view-bar__shortcuts {
  display: flex;
  gap: 6px;
}
.view-bar button,
.detail-action {
  padding: 6px 10px;
  min-height: 34px;
  border: 1px solid #e0d3c2;
  border-radius: 8px;
  background: #fffaf3;
  color: #6b542e;
  font-size: 13px;
  white-space: nowrap;
  cursor: pointer;
}
.view-bar button:hover,
.detail-action:hover {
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
  gap: 6px;
}
.family-nav__item {
  text-align: left;
  border: 0;
  background: transparent;
  border-radius: 8px;
  padding: 10px;
  cursor: pointer;
  display: flex;
  gap: 8px;
  align-items: center;
  color: inherit;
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
  font-size: 13px;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.family-nav__count {
  flex-shrink: 0;
  font-size: 11px;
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
.search-panel {
  flex: 1;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 12px 20px 40px;
}
.search-panel__count {
  margin: 0 0 10px;
  color: #7a654c;
  font-size: 13px;
}
.search-panel__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 6px;
  max-width: 720px;
}
.search-panel__item {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 8px 10px;
  border-radius: 8px;
  background: #fffaf3;
  border: 1px solid #eadfce;
  cursor: pointer;
}
.search-panel__item:hover {
  background: #f3ebe0;
}
.search-panel__name {
  font-size: 14px;
}
.search-panel__sub {
  font-size: 12px;
  color: #8a7760;
}
.search-panel__more {
  color: #8a7760;
  font-size: 13px;
}

@media (max-width: 900px) {
  .topbar {
    padding: 12px 14px;
    position: sticky;
    top: 0;
  }
  .topbar__search {
    max-width: none;
    width: 100%;
  }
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
