<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue'
import type { Family } from '../types/genealogy'
import { displayFamilyName } from '../utils/displayName'

const props = defineProps<{
  families: Family[]
  modelValue: string
  open: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [id: string]
  'update:open': [open: boolean]
}>()

const activeFamily = computed(
  () => props.families.find((f) => f.id === props.modelValue) ?? props.families[0],
)

function openSheet() {
  emit('update:open', true)
}

function closeSheet() {
  emit('update:open', false)
}

function pick(id: string) {
  emit('update:modelValue', id)
  closeSheet()
}

watch(
  () => props.open,
  (open) => {
    document.body.style.overflow = open ? 'hidden' : ''
  },
)

onUnmounted(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="family-switcher">
    <button type="button" class="family-switcher__trigger" @click="openSheet">
      <div class="family-switcher__text">
        <span class="family-switcher__label">当前房系</span>
        <span class="family-switcher__name">
          {{ displayFamilyName(activeFamily?.name || '') }}
        </span>
      </div>
      <span class="family-switcher__meta">
        <span class="family-switcher__count">{{ activeFamily?.personCount ?? 0 }}</span>
        <span class="family-switcher__action">切换</span>
      </span>
    </button>

    <Teleport to="body">
      <div v-if="open" class="family-sheet" role="dialog" aria-modal="true" aria-label="切换房系">
        <button type="button" class="family-sheet__mask" aria-label="关闭" @click="closeSheet" />
        <div class="family-sheet__panel">
          <header class="family-sheet__head">
            <h2>切换房系</h2>
            <button type="button" class="family-sheet__close" @click="closeSheet">关闭</button>
          </header>
          <ul class="family-sheet__list">
            <li v-for="f in families" :key="f.id">
              <button
                type="button"
                class="family-sheet__item"
                :class="{ 'is-active': f.id === modelValue }"
                @click="pick(f.id)"
              >
                <span class="family-sheet__name">{{ displayFamilyName(f.name) }}</span>
                <span class="family-sheet__count">{{ f.personCount }}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.family-switcher {
  flex-shrink: 0;
  padding: 8px 12px;
  border-bottom: 1px solid #e6d9c8;
  background: #f3ebe0;
}
.family-switcher__trigger {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  border: 1px solid #e0d3c2;
  background: #fffaf3;
  border-radius: 10px;
  padding: 10px 12px;
  cursor: pointer;
  color: inherit;
}
.family-switcher__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.family-switcher__label {
  font-size: 11px;
  color: #8a7760;
}
.family-switcher__name {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.family-switcher__meta {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}
.family-switcher__count {
  font-size: 12px;
  color: #7a654c;
  background: #efe6d8;
  border-radius: 999px;
  padding: 2px 8px;
}
.family-switcher__action {
  font-size: 13px;
  color: #6b542e;
  font-weight: 600;
}

.family-sheet {
  position: fixed;
  inset: 0;
  /* 须高于 AppTabBar（z-index: 100），否则末项会被底栏挡住 */
  z-index: 200;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.family-sheet__mask {
  position: absolute;
  inset: 0;
  border: 0;
  background: rgba(40, 30, 18, 0.45);
  cursor: pointer;
}
.family-sheet__panel {
  position: relative;
  z-index: 1;
  width: min(100%, 520px);
  max-height: min(72vh, 560px);
  display: flex;
  flex-direction: column;
  background: #fffaf3;
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -8px 28px rgba(60, 40, 20, 0.18);
  /* 避开底部手势条；弹层已盖住底栏，不必再为底栏留空 */
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
.family-sheet__head {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #eadfce;
}
.family-sheet__head h2 {
  margin: 0;
  font-size: 16px;
}
.family-sheet__close {
  border: 0;
  background: transparent;
  color: #7a654c;
  font-size: 14px;
  cursor: pointer;
  padding: 4px 2px;
}
.family-sheet__list {
  list-style: none;
  margin: 0;
  padding: 8px 10px 24px;
  overflow: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}
.family-sheet__item {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  text-align: left;
  border: 0;
  background: transparent;
  border-radius: 10px;
  padding: 12px 10px;
  cursor: pointer;
  color: inherit;
}
.family-sheet__item:hover,
.family-sheet__item.is-active {
  background: #efe4d4;
}
.family-sheet__name {
  flex: 1;
  font-size: 14px;
  line-height: 1.45;
  white-space: normal;
  word-break: break-word;
}
.family-sheet__count {
  flex-shrink: 0;
  font-size: 12px;
  color: #7a654c;
  background: #fff;
  border-radius: 999px;
  padding: 2px 8px;
  margin-top: 2px;
}
</style>
