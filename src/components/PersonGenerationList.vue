<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Family, GenerationFilter, Person } from '../types/genealogy'
import { displayFamilyName, displayPersonAlias } from '../utils/displayName'
import DropdownSelect from './DropdownSelect.vue'

const props = defineProps<{
  families: Family[]
  people: Person[]
  peopleById: Map<string, Person>
  selectedId: string | null
}>()

const familyId = defineModel<string>('familyId', { required: true })
const generation = defineModel<GenerationFilter>('generation', { required: true })
const emit = defineEmits<{ select: [id: string] }>()

const sortOrder = ref<'desc' | 'asc'>('desc')
const fromGeneration = ref<number | null>(null)
const toGeneration = ref<number | null>(null)
const pageSize = 60
const visibleCount = ref(pageSize)

const scopedPeople = computed(() =>
  familyId.value ? props.people.filter((person) => person.familyId === familyId.value) : props.people,
)
const generations = computed(() =>
  [...new Set(scopedPeople.value.map((person) => person.generation).filter((value) => value > 0))]
    .sort((a, b) => b - a),
)
const latestGeneration = computed(() => generations.value[0])

const familyOptions = computed(() => [
  { value: '', label: '全族（全部房系）' },
  ...props.families.map((family) => ({ value: family.id, label: displayFamilyName(family.name) })),
])
const generationOptions = computed(() =>
  generations.value.map((value) => ({ value, label: `第 ${value} 世` })),
)
const generationFilters = computed(() => [
  { value: 'all', label: '全部世次' },
  { value: 'latest', label: '最新一代', disabled: latestGeneration.value === undefined },
  ...generationOptions.value,
  { value: 'range', label: '自选范围' },
] as const)
const sortOptions = [
  { value: 'desc', label: '世次倒序' },
  { value: 'asc', label: '世次正序' },
] as const
const fromOptions = computed(() => [
  { value: null, label: '不限' },
  ...generationOptions.value.filter(({ value }) => toGeneration.value === null || value <= toGeneration.value),
])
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

const familyOrder = computed(() => new Map(props.families.map((family, i) => [family.id, i])))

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

const groups = computed(() => {
  const byGeneration = new Map<number, Person[]>()
  for (const person of orderedPeople.value.slice(0, visibleCount.value)) {
    const group = byGeneration.get(person.generation)
    if (group) group.push(person)
    else byGeneration.set(person.generation, [person])
  }
  return [...byGeneration.entries()]
})

function displayPersonName(person: Person): string {
  const alias = displayPersonAlias(person)
  return alias ? `${person.name}（${alias}）` : person.name
}
</script>

<template>
  <section class="generation-list" aria-label="世次列表">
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
                <span v-if="person.parentId && peopleById.has(person.parentId)">
                  父亲 · {{ peopleById.get(person.parentId)?.name }}
                </span>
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
  gap: 8px;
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
  gap: 8px;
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
  font-size: 13px;
  cursor: pointer;
}
.generation-list__summary {
  margin: 14px 0 10px;
  color: #7a654c;
  font-size: 13px;
}
.generation-list__group + .generation-list__group {
  margin-top: 16px;
}
.generation-list__group h2 {
  margin: 0 0 6px;
  color: #6b542e;
  font-size: 15px;
}
.generation-list__group ul {
  display: grid;
  gap: 4px;
  list-style: none;
  margin: 0;
  padding: 0;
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
  gap: 2px;
  min-width: 0;
  font-size: 14px;
}
.generation-list__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0 12px;
  color: #7a654c;
  font-size: 12px;
}
@media (max-width: 520px) {
  .generation-list__family {
    flex-basis: 100%;
  }
}
</style>
