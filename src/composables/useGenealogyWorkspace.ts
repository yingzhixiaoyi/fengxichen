import { computed, nextTick, onMounted, ref, watch, type ComponentPublicInstance } from 'vue'
import type { GenerationFilter, Person } from '../type'
import { displayFamilyName } from '../utils/displayName'
import { useGenealogy } from './useGenealogy'
import type PersonCard from '../components/PersonCard.vue'

/**
 * 【补充说明】族谱页工作区状态与视图切换。
 *
 * 用途：集中管理房系、选中人、树/列表模式、搜索与滚动定位，避免 GenealogyPage.vue 超 400 行。
 * 使用场景：仅由 `pages/GenealogyPage.vue` 调用；页面挂载时自动 `load()`。
 * 使用说明：返回的 ref/computed 直接绑定模板；`showInTree` / `selectListPerson` 负责跨面板滚动。
 */
export function useGenealogyWorkspace() {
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

  /** 当前选中的房系 id；空字符串表示尚未从数据回填。 */
  const activeFamilyId = ref('')
  /** 当前详情面板人物 id。 */
  const selectedId = ref<string | null>(null)
  /** 顶栏搜索关键词；非空时进入搜索面板。 */
  const keyword = ref('')
  /** 世系树需展开的祖先节点 id 集合。 */
  const expandIds = ref<Set<string>>(new Set())
  /** 手机端房系切换底部弹层是否打开。 */
  const familySheetOpen = ref(false)
  /** 展示模式：世系树或世次列表。 */
  const viewMode = ref<'tree' | 'list'>('tree')
  /** 列表是否跨全族（忽略当前房系筛选）。 */
  const allFamilies = ref(false)
  /** 世次列表的世代筛选条件。 */
  const generationFilter = ref<GenerationFilter>('all')
  /** 工作区滚动容器（手机端整列滚动）。 */
  const workspace = ref<HTMLElement | null>(null)
  /** 主列表/树滚动容器。 */
  const mainPane = ref<HTMLElement | null>(null)
  /** 人物详情卡片组件实例，用于列表选中后滚入视口。 */
  const personCard = ref<InstanceType<typeof PersonCard> | null>(null)

  onMounted(load)

  watch(
    data,
    (genealogy) => {
      if (!activeFamilyId.value) activeFamilyId.value = genealogy?.families[0]?.id ?? ''
    },
    { immediate: true },
  )

  /** 当前房系展示名（已去掉卷次编号前缀）。 */
  const activeFamilyName = computed(() =>
    displayFamilyName(
      data.value?.families.find((family) => family.id === activeFamilyId.value)?.name ?? '',
    ),
  )

  /** 列表房系筛选：空字符串表示「全族」。 */
  const listFamilyId = computed({
    get: () => (allFamilies.value ? '' : activeFamilyId.value),
    set: (id: string) => {
      allFamilies.value = !id
      if (id) activeFamilyId.value = id
    },
  })

  /** 当前房系世系树根节点。 */
  const treeRoots = computed(() =>
    activeFamilyId.value ? treeOfFamily(activeFamilyId.value) : [],
  )

  /** 详情面板人物；无选中时为 null。 */
  const selectedPerson = computed<Person | null>(() =>
    selectedId.value ? (peopleById.value.get(selectedId.value) ?? null) : null,
  )

  /** 搜索命中列表；关键词为空时返回空数组。 */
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

  /**
   * 用途：收集人物到根的祖先 id，供树展开。
   * 使用场景：`showInTree` 定位节点前调用。
   * 使用说明：含自身 id；断链时停在无 parent 的节点。
   */
  function ancestorPath(person: Person): Set<string> {
    const path = new Set<string>()
    let cur: Person | undefined = person
    while (cur) {
      path.add(cur.id)
      cur = cur.parentId ? peopleById.value.get(cur.parentId) : undefined
    }
    return path
  }

  /**
   * 用途：切到世系树并滚到指定人物行。
   * 使用场景：搜索命中点击、列表「在世系树中查看」。
   * 使用说明：会切换房系、清空关键词、展开祖先链。
   */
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

  /** 用途：切回世系树；若已有选中人则走 `showInTree` 保持定位。 */
  function showTree() {
    if (viewMode.value === 'tree') return
    if (selectedId.value) void showInTree(selectedId.value)
    else viewMode.value = 'tree'
  }

  /** 用途：切到世次列表并重置滚动位置。 */
  async function showList() {
    viewMode.value = 'list'
    familySheetOpen.value = false
    await nextTick()
    if (mainPane.value) mainPane.value.scrollTop = 0
    if (workspace.value) workspace.value.scrollTop = 0
  }

  /**
   * 用途：一键看最新一代。
   * 使用场景：顶栏「本房最新一代 / 全族最新一代」。
   * 使用说明：`scope==='all'` 时列表跨房系。
   */
  function showLatest(scope: 'family' | 'all') {
    allFamilies.value = scope === 'all'
    generationFilter.value = 'latest'
    void showList()
  }

  /** 用途：列表选中人物并在手机端把详情卡滚入视口。 */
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

  /** 用途：从详情返回列表，尽量滚回原列表项。 */
  function returnToList() {
    const id = selectedId.value
    const row =
      id && mainPane.value?.querySelector<HTMLElement>(`[data-person-id="${CSS.escape(id)}"]`)
    if (row) {
      row.focus({ preventScroll: true })
      row.scrollIntoView({ block: 'center', behavior: 'smooth' })
    } else {
      void showList()
    }
  }

  /** 模板 :ref：绑定工作区滚动容器。 */
  function bindWorkspace(el: Element | ComponentPublicInstance | null) {
    workspace.value = (el as HTMLElement | null) ?? null
  }
  /** 模板 :ref：绑定主面板（树/列表）滚动容器。 */
  function bindMainPane(el: Element | ComponentPublicInstance | null) {
    mainPane.value = (el as HTMLElement | null) ?? null
  }
  /** 模板 :ref：绑定人物详情卡实例。 */
  function bindPersonCard(el: Element | ComponentPublicInstance | null) {
    personCard.value = (el as InstanceType<typeof PersonCard> | null) ?? null
  }

  return {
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
    allFamilies,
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
  }
}
