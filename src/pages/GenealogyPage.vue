<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import SearchBar from '../components/SearchBar.vue'
import PersonTree from '../components/PersonTree.vue'
import PersonCard from '../components/PersonCard.vue'
import PhotoSlot from '../components/PhotoSlot.vue'
import FamilySwitcher from '../components/FamilySwitcher.vue'
import { useGenealogy } from '../composables/useGenealogy'
import type { Person } from '../types/genealogy'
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

onMounted(async () => {
  await load()
  if (data.value?.families.length) {
    activeFamilyId.value = data.value.families[0].id
  }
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

function scrollToPerson(id: string, attempt = 0) {
  nextTick(() => {
    const row = document.querySelector(
      `.tree-node[data-id="${CSS.escape(id)}"] .tree-node__row`,
    ) as HTMLElement | null
    if (!row) {
      if (attempt < 8) window.setTimeout(() => scrollToPerson(id, attempt + 1), 40)
      return
    }
    row.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' })
  })
}

function selectPerson(id: string) {
  const person = peopleById.value.get(id)
  if (!person) return

  selectedId.value = id
  expandIds.value = ancestorPath(person)
  if (person.familyId !== activeFamilyId.value) {
    activeFamilyId.value = person.familyId
  }
  keyword.value = ''
  scrollToPerson(id)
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
            @click="selectPerson(p.id)"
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

      <div v-else class="workspace">
        <FamilySwitcher
          v-model="activeFamilyId"
          v-model:open="familySheetOpen"
          class="family-switcher-mobile"
          :families="data.families"
        />

        <nav class="family-nav" aria-label="房系">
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

        <main class="main-pane">
          <PersonTree
            :roots="treeRoots"
            :selected-id="selectedId"
            :expand-ids="expandIds"
            @select="selectPerson"
          />
        </main>

        <PersonCard
          :person="selectedPerson"
          :people-by-id="peopleById"
          class="detail-pane"
        />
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
.workspace {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(220px, 300px) minmax(280px, 1fr) minmax(280px, 360px);
  overflow: hidden;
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
}
</style>
