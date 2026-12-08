<script setup lang="ts">
/**
 * 世次列表：房系/世代筛选、排序、分页「显示更多」。
 * 使用场景：GenealogyPage 列表模式（KeepAlive）。
 */
import { computed, ref, watch } from 'vue'
import type { Family, GenerationFilter, Person } from '../type'
import { displayFamilyName, displayPersonAlias } from '../utils/displayName'
import DropdownSelect from './DropdownSelect.vue'

const props = defineProps<{
  families: Family[]
  people: Person[]
  peopleById: Map<string, Person>
  selectedId: string | null
}>()

/** 当前房系筛选；空串表示全族。 */
const familyId = defineModel<string>('familyId', { required: true })
/** 世代筛选：all / latest / range / 具体世次。 */
const generation = defineModel<GenerationFilter>('generation', { required: true })
const emit = defineEmits<{ select: [id: string] }>()

/** 世次排序方向。 */
const sortOrder = ref<'desc' | 'asc'>('desc')
/** 自选范围起点世次；null 表示不限。 */
const fromGeneration = ref<number | null>(null)
/** 自选范围终点世次；null 表示不限。 */
const toGeneration = ref<number | null>(null)
/** 每页追加人数。 */
const pageSize = 60
/** 当前已渲染人数上限（分页）。 */
const visibleCount = ref(pageSize)

/** 当前房系（或全族）人物集合。 */
const scopedPeople = computed(() =>
  familyId.value ? props.people.filter((person) => person.familyId === familyId.value) : props.people,
)
/** 作用域内出现过的世次（降序）。 */
const generations = computed(() =>
  [...new Set(scopedPeople.value.map((person) => person.generation).filter((value) => value > 0))]
    .sort((a, b) => b - a),
)
/** 最新一代世次数值。 */
const latestGeneration = computed(() => generations.value[0])

/** 房系下拉选项（含「全族」）。 */
const familyOptions = computed(() => [
  { value: '', label: '全族（全部房系）' },
  ...props.families.map((family) => ({ value: family.id, label: displayFamilyName(family.name) })),
])
/** 具体世次下拉项。 */
const generationOptions = computed(() =>
  generations.value.map((value) => ({ value, label: `第 ${value} 世` })),
)
/** 世代筛选下拉（全部/最新/各世/自选）。 */
const generationFilters = computed(() => [
  { value: 'all', label: '全部世次' },
  { value: 'latest', label: '最新一代', disabled: latestGeneration.value === undefined },
  ...generationOptions.value,
  { value: 'range', label: '自选范围' },
] as const)
/** 排序方式下拉。 */
const sortOptions = [
  { value: 'desc', label: '世次倒序' },
  { value: 'asc', label: '世次正序' },
] as const
/** 自选范围「起」选项。 */
const fromOptions = computed(() => [
  { value: null, label: '不限' },
  ...generationOptions.value.filter(({ value }) => toGeneration.value === null || value <= toGeneration.value),
])
/** 自选范围「止」选项。 */
const toOptions = computed(() => [
  { value: null, label: '不限' },
  ...generationOptions.value.filter(({ value }) => fromGeneration.value === null || value >= fromGeneration.value),
])

watch(generations, (values) => {
  if (typeof generation.value === 'number' && !values.includes(generation.value)) {
    generation.value = 'all'
  }
  if (fromGeneration.value !== null && !values.includes(fromGeneration.value)) {
    fromGeneration.value = null
  }
  if (toGeneration.value !== null && !values.includes(toGeneration.value)) {
    toGeneration.value = null
  }
})

/** 房系展示顺序索引，排序时稳定同辈跨房次序。 */
const familyOrder = computed(() => new Map(props.families.map((family, i) => [family.id, i])))

/** 筛选+排序后的完整人物序列（未分页截断）。 */
const orderedPeople = computed(() => {
  const filter = generation.value
  const direction = sortOrder.value === 'asc' ? 1 : -1
  const matching = scopedPeople.value.filter((person) => {
    const value = person.generation
    if (filter === 'latest') return value === latestGeneration.value
    if (filter === 'range') {
      return value >= (fromGeneration.value ?? 1) && value <= (toGeneration.value ?? Infinity)
    }
    return filter === 'all' || value === filter
  })

  return matching.sort((a, b) =>
    Number(a.generation <= 0) - Number(b.generation <= 0) ||
    direction * (a.generation - b.generation) ||
    (familyOrder.value.get(a.familyId) ?? 0) - (familyOrder.value.get(b.familyId) ?? 0) ||
    a.code.localeCompare(b.code) ||
    a.id.localeCompare(b.id),
  )
})

watch(orderedPeople, () => {
  visibleCount.value = pageSize
})

/** 按世次分组的可见人物（已应用 visibleCount）。 */
const groups = computed(() => {
  const byGeneration = new Map<number, Person[]>()
  for (const person of orderedPeople.value.slice(0, visibleCount.value)) {
    const group = byGeneration.get(person.generation)
    if (group) group.push(person)
    else byGeneration.set(person.generation, [person])
  }
  return [...byGeneration.entries()]
})

/** 用途：人物名 + 小名；场景：列表主名与父亲栏。 */
function displayPersonName(person: Person): string {
  const alias = displayPersonAlias(person)
  return alias ? `${person.name}（${alias}）` : person.name
}

/** 用途：解析父亲展示文案；场景：世次列表 meta 行。 */
function displayFatherName(person: Person): string {
  if (!person.parentId) return ''
  const father = props.peopleById.get(person.parentId)
  return father ? displayPersonName(father) : ''
}
</script>

<template>
  <!-- 用途：世次列表主区；内容：筛选条 + 分组人物 -->
  <section class="generation-list" aria-label="世次列表">
    <!-- 用途：筛选排序条；内容：房系/世次/范围/排序下拉 -->
    <div class="generation-list__filters" role="group" aria-label="筛选和排序">
      <DropdownSelect
        v-model="familyId"
        class="generation-list__filter generation-list__family"
        label="房系"
        :options="familyOptions"
      />
      <DropdownSelect v-model="generation" class="generation-list__filter" label="世次" :options="generationFilters" />
      <DropdownSelect v-model="sortOrder" class="generation-list__filter" label="排序" :options="sortOptions" />
      <div v-if="generation === 'range'" class="generation-list__range">
        <DropdownSelect v-model="fromGeneration" class="generation-list__filter" label="起始世次" :options="fromOptions" />
        <DropdownSelect v-model="toGeneration" class="generation-list__filter" label="结束世次" :options="toOptions" />
      </div>
    </div>

    <p class="generation-list__summary" role="status">
      <template v-if="generation === 'latest' && latestGeneration !== undefined">
        最新一代 · 第 {{ latestGeneration }} 世 ·
      </template>
      共 {{ orderedPeople.length }} 人
    </p>
    <p v-if="!orderedPeople.length" class="generation-list__summary">没有符合条件的族人</p>

    <section v-for="[value, people] in groups" :key="value" class="generation-list__group">
      <h2>{{ value > 0 ? `第 ${value} 世` : '世次未录' }}</h2>
      <ul>
        <li v-for="person in people" :key="person.id">
          <button
            type="button"
            class="generation-list__person"
            :data-person-id="person.id"
            :aria-pressed="selectedId === person.id"
            @click="emit('select', person.id)"
          >
            <span class="generation-list__person-text">
              <strong>{{ displayPersonName(person) }}</strong>
              <span class="generation-list__meta">
                <span>{{ displayFamilyName(person.familyName) }}</span>
                <span v-if="displayFatherName(person)">父亲 · {{ displayFatherName(person) }}</span>
              </span>
            </span>
          </button>
        </li>
      </ul>
    </section>

    <button
      v-if="visibleCount < orderedPeople.length"
      type="button"
      class="generation-list__more"
      @click="visibleCount += pageSize"
    >
      显示更多（已显示 {{ visibleCount }} / {{ orderedPeople.length }} 人）
    </button>
  </section>
</template>

<style scoped>
.generation-list__filters {
  display: flex;
  flex-wrap: wrap;
  margin: -8px 0 0 -8px;
  width: calc(100% + 8px);
}
.generation-list__filters > * {
  margin: 8px 0 0 8px;
}
.generation-list__filter {
  flex: 1 0 108px;
}
.generation-list__family {
  flex-basis: 180px;
}
.generation-list__range {
  flex: 1 0 100%;
  display: flex;
}
.generation-list__range > * + * {
  margin-left: 8px;
}
.generation-list__more {
  min-height: 38px;
  width: 100%;
  border: 1px solid #e0d3c2;
  border-radius: 8px;
  background: #fffaf3;
  padding: 6px 8px;
  margin-top: 12px;
  color: #6b542e;
  font-size: calc(13px * var(--fx-font-scale));
  cursor: pointer;
}
.generation-list__summary {
  margin: 14px 0 10px;
  color: #7a654c;
  font-size: calc(13px * var(--fx-font-scale));
}
.generation-list__group + .generation-list__group {
  margin-top: 16px;
}
.generation-list__group h2 {
  margin: 0 0 6px;
  color: #6b542e;
  font-size: calc(15px * var(--fx-font-scale));
}
.generation-list__group ul {
  display: grid;
  list-style: none;
  margin: 0;
  padding: 0;
}
.generation-list__group ul > * + * {
  margin-top: 4px;
}
.generation-list__person {
  display: block;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #eadfce;
  border-radius: 8px;
  background: #fffaf3;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.generation-list__person:hover {
  background: #f3ebe0;
}
.generation-list__person[aria-pressed='true'] {
  border-color: #cbb896;
  background: #e8dcc8;
}
.generation-list__person-text {
  display: grid;
  min-width: 0;
  font-size: calc(14px * var(--fx-font-scale));
}
.generation-list__person-text > * + * {
  margin-top: 2px;
}
.generation-list__meta {
  display: flex;
  flex-wrap: wrap;
  color: #7a654c;
  font-size: calc(12px * var(--fx-font-scale));
}
.generation-list__meta > * + * {
  margin-left: 12px;
}
@media (max-width: 520px) {
  .generation-list__family {
    flex-basis: 100%;
  }
}
</style>
