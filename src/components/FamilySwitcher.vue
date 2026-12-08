<script setup lang="ts">
/**
 * 手机端房系切换：触发条 + Teleport 底部选择层。
 * 使用场景：GenealogyPage 树模式窄屏；打开时锁 body 滚动。
 */
import { computed, onUnmounted, watch } from 'vue'
import type { Family } from '../type'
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

/** 当前选中房系对象；无匹配时回退第一房。 */
const activeFamily = computed(
  () => props.families.find((f) => f.id === props.modelValue) ?? props.families[0],
)

/** 用途：打开房系选择层。 */
function openSheet() {
  emit('update:open', true)
}

/** 用途：关闭房系选择层。 */
function closeSheet() {
  emit('update:open', false)
}

/** 用途：选中某房并关闭弹层。 */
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
  <!-- 用途：手机房系切换器；内容：当前房触发条 + 底部 sheet -->
  <div class="family-switcher">
    <!-- 用途：打开选择层；内容：当前房名与人数 -->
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

    <!-- 用途：挂到 body 以免被底栏遮挡；内容：房系列表弹层 -->
    <Teleport to="body">
      <div v-if="open" class="family-sheet" role="dialog" aria-modal="true" aria-label="切换房系">
        <!-- 用途：遮罩点击关闭 -->
        <button type="button" class="family-sheet__mask" aria-label="关闭" @click="closeSheet" />
        <!-- 用途：底部面板；内容：标题与房系按钮列表 -->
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
  text-align: left;
  border: 1px solid #e0d3c2;
  background: #fffaf3;
  border-radius: 10px;
  padding: 10px 12px;
  cursor: pointer;
  color: inherit;
}
.family-switcher__trigger > * + * {
  margin-left: 12px;
}
.family-switcher__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.family-switcher__text > * + * {
  margin-top: 2px;
}
.family-switcher__label {
  font-size: calc(11px * var(--fx-font-scale));
  color: #8a7760;
}
.family-switcher__name {
  font-size: calc(14px * var(--fx-font-scale));
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.family-switcher__meta {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}
.family-switcher__meta > * + * {
  margin-left: 8px;
}
.family-switcher__count {
  font-size: calc(12px * var(--fx-font-scale));
  color: #7a654c;
  background: #efe6d8;
  border-radius: 999px;
  padding: 2px 8px;
}
.family-switcher__action {
  font-size: calc(13px * var(--fx-font-scale));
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
  font-size: calc(16px * var(--fx-font-scale));
}
.family-sheet__close {
  border: 0;
  background: transparent;
  color: #7a654c;
  font-size: calc(14px * var(--fx-font-scale));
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
  text-align: left;
  border: 0;
  background: transparent;
  border-radius: 10px;
  padding: 12px 10px;
  cursor: pointer;
  color: inherit;
}
.family-sheet__item > * + * {
  margin-left: 10px;
}
.family-sheet__item:hover,
.family-sheet__item.is-active {
  background: #efe4d4;
}
.family-sheet__name {
  flex: 1;
  font-size: calc(14px * var(--fx-font-scale));
  line-height: 1.45;
  white-space: normal;
  word-break: break-word;
}
.family-sheet__count {
  flex-shrink: 0;
  font-size: calc(12px * var(--fx-font-scale));
  color: #7a654c;
  background: #fff;
  border-radius: 999px;
  padding: 2px 8px;
  margin-top: 2px;
}
</style>
