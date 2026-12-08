<script setup lang="ts" generic="T extends string | number | null">
/**
 * 无障碍下拉选择：Teleport 面板、键盘导航、KeepAlive 失活时关闭。
 * 使用场景：PersonGenerationList 筛选项。
 */
import { computed, nextTick, onDeactivated, ref, useId, watch } from 'vue'

const props = defineProps<{
  label: string
  options: readonly { value: T; label: string; disabled?: boolean }[]
}>()
/** 当前选中值（v-model）。 */
const value = defineModel<T>({ required: true })

/** 触发器/列表关联 id。 */
const id = useId()
/** 触发按钮 DOM。 */
const trigger = ref<HTMLButtonElement | null>(null)
/** 选项列表 DOM。 */
const list = ref<HTMLUListElement | null>(null)
/** 面板内隐藏的关闭焦点陷阱节点。 */
const dismiss = ref<HTMLButtonElement | null>(null)
/** 面板是否打开。 */
const open = ref(false)
/** 键盘高亮的选项下标。 */
const activeIndex = ref(-1)
/** 面板定位 CSS 变量。 */
const position = ref<Record<string, string>>({})
/** 当前值在 options 中的下标。 */
const selectedIndex = computed(() => props.options.findIndex((option) => option.value === value.value))
/** 触发器展示文案。 */
const selectedLabel = computed(() => props.options[selectedIndex.value]?.label ?? '请选择')
/** 可点选（非 disabled）选项下标列表。 */
const enabledIndexes = computed(() =>
  props.options.flatMap((option, index) => option.disabled ? [] : [index]),
)

/** 用途：按触发器位置计算面板 CSS 变量（上方/下方自适应）。 */
function positionPanel() {
  const rect = trigger.value?.getBoundingClientRect()
  if (!rect) return

  const margin = 12
  const gap = 6
  const width = Math.min(Math.max(rect.width, 240), window.innerWidth - margin * 2)
  const below = window.innerHeight - rect.bottom - gap - margin
  const above = rect.top - gap - margin
  const placeAbove = below < 320 && above > below

  position.value = {
    '--dropdown-left': `${Math.max(margin, Math.min(rect.left, window.innerWidth - width - margin))}px`,
    '--dropdown-width': `${width}px`,
    '--dropdown-top': placeAbove ? 'auto' : `${rect.bottom + gap}px`,
    '--dropdown-bottom': placeAbove ? `${window.innerHeight - rect.top + gap}px` : 'auto',
    '--dropdown-height': `${Math.min(360, placeAbove ? above : below)}px`,
  }
}

/** 用途：把高亮项滚入列表可视区。 */
function revealOption() {
  const item = list.value?.children[activeIndex.value]
  item?.scrollIntoView({ block: 'nearest' })
}

/** 用途：打开选项面板并聚焦列表。 */
async function openOptions() {
  if (open.value || !enabledIndexes.value.length) return
  const selected = selectedIndex.value
  activeIndex.value = enabledIndexes.value.includes(selected) ? selected : enabledIndexes.value[0]!
  positionPanel()
  open.value = true
  await nextTick()
  list.value?.focus({ preventScroll: true })
  revealOption()
}

/** 用途：关闭面板；可选把焦点还给触发器。 */
async function closeOptions(restoreFocus = true) {
  if (!open.value) return
  open.value = false
  if (!restoreFocus) return
  await nextTick()
  trigger.value?.focus({ preventScroll: true })
}

/** 用途：选中某项并关闭。 */
function choose(index: number) {
  const option = props.options[index]
  if (!option || option.disabled) return
  value.value = option.value
  void closeOptions()
}

/** 用途：列表内方向键/Home/End/Enter 导航。 */
function onListKeydown(event: KeyboardEvent) {
  const indexes = enabledIndexes.value
  const current = indexes.indexOf(activeIndex.value)
  if (event.key === 'ArrowDown') activeIndex.value = indexes[Math.min(current + 1, indexes.length - 1)] ?? -1
  else if (event.key === 'ArrowUp') activeIndex.value = indexes[Math.max(current - 1, 0)] ?? -1
  else if (event.key === 'Home') activeIndex.value = indexes[0] ?? -1
  else if (event.key === 'End') activeIndex.value = indexes[indexes.length - 1] ?? -1
  else if (event.key === 'Enter' || event.key === ' ') choose(activeIndex.value)
  else return

  event.preventDefault()
  revealOption()
}

/** 用途：Tab 在列表与 dismiss 按钮间循环，避免焦点逃出面板。 */
function keepFocus(event: KeyboardEvent) {
  if (!dismiss.value?.getClientRects().length) return
  const next = event.target === dismiss.value ? list.value : dismiss.value
  next?.focus({ preventScroll: true })
}

watch(open, (isOpen, _, onCleanup) => {
  if (!isOpen) return
  window.addEventListener('resize', positionPanel)
  onCleanup(() => window.removeEventListener('resize', positionPanel))
})

onDeactivated(() => void closeOptions(false))
</script>

<template>
  <!-- 用途：带标签的下拉选择；内容：触发器 + Teleport 面板 -->
  <div class="dropdown-select">
    <!-- 用途：字段标签文案 -->
    <span :id="`${id}-label`" class="dropdown-select__label">{{ label }}</span>
    <!-- 用途：打开选项；内容：当前选中文案 -->
    <button
      ref="trigger"
      type="button"
      class="dropdown-select__trigger"
      :aria-labelledby="`${id}-label ${id}-value`"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-controls="open ? `${id}-panel` : undefined"
      :disabled="!enabledIndexes.length"
      @click="openOptions"
      @keydown.down.prevent="openOptions"
      @keydown.up.prevent="openOptions"
    >
      <span :id="`${id}-value`" class="dropdown-select__value">{{ selectedLabel }}</span>
      <span class="dropdown-select__chevron" aria-hidden="true" />
    </button>

    <!-- 用途：挂到 body 以免被底栏裁切；内容：遮罩 + 选项列表 -->
    <Teleport to="body">
      <div v-if="open" class="dropdown-popup">
        <!-- 用途：点击遮罩关闭 -->
        <div class="dropdown-popup__mask" aria-hidden="true" @click="closeOptions()" />
        <!-- 用途：定位后的选项面板 -->
        <div
          :id="`${id}-panel`"
          class="dropdown-popup__panel"
          role="dialog"
          aria-modal="true"
          :aria-label="label"
          :style="position"
          @keydown.esc.stop.prevent="closeOptions()"
          @keydown.tab.prevent="keepFocus"
        >
          <!-- 用途：面板头（含焦点陷阱关闭钮） -->
          <header class="dropdown-popup__header">
            <strong>{{ label }}</strong>
            <button ref="dismiss" type="button" class="dropdown-popup__close" @click="closeOptions()">
              关闭
            </button>
          </header>
          <!-- 用途：可键盘导航的选项列表 -->
          <ul
            ref="list"
            class="dropdown-popup__list"
            role="listbox"
            tabindex="0"
            :aria-label="label"
            :aria-activedescendant="activeIndex >= 0 ? `${id}-option-${activeIndex}` : undefined"
            @keydown="onListKeydown"
          >
            <!-- 用途：单个选项；内容：标签与选中勾 -->
            <li
              v-for="(option, index) in options"
              :id="`${id}-option-${index}`"
              :key="index"
              class="dropdown-popup__option"
              :class="{ 'is-active': activeIndex === index }"
              role="option"
              :aria-selected="index === selectedIndex"
              :aria-disabled="option.disabled || undefined"
              @click="choose(index)"
            >
              <span>{{ option.label }}</span>
              <span v-if="index === selectedIndex" class="dropdown-popup__check" aria-hidden="true">✓</span>
            </li>
          </ul>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.dropdown-select {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
}
.dropdown-select > * + * {
  margin-top: 4px;
}
.dropdown-select__label {
  color: #6b542e;
  font-size: calc(13px * var(--fx-font-scale));
}
.dropdown-select__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 38px;
  padding: 6px 10px;
  border: 1px solid #e0d3c2;
  border-radius: 8px;
  background: #fffaf3;
  color: #2c2418;
  font-size: calc(14px * var(--fx-font-scale));
  text-align: left;
  cursor: pointer;
}
.dropdown-select__trigger > * + * {
  margin-left: 8px;
}
.dropdown-select__trigger[aria-expanded='true'] {
  border-color: #a88352;
}
.dropdown-select__value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dropdown-select__chevron {
  flex: 0 0 7px;
  height: 7px;
  margin: 0 2px 3px 0;
  border: solid #6b542e;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
}
.dropdown-popup {
  position: fixed;
  inset: 0;
  z-index: 200;
}
.dropdown-popup__mask {
  position: absolute;
  inset: 0;
  touch-action: none;
}
.dropdown-popup__panel {
  position: absolute;
  display: flex;
  flex-direction: column;
  top: var(--dropdown-top);
  bottom: var(--dropdown-bottom);
  left: var(--dropdown-left);
  width: var(--dropdown-width);
  max-height: var(--dropdown-height);
  overflow: hidden;
  border: 1px solid #e0d3c2;
  border-radius: 10px;
  background: #fffaf3;
  box-shadow: 0 10px 26px rgb(60 40 20 / 14%);
}
.dropdown-popup__header {
  display: none;
}
.dropdown-popup__list {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  outline: none;
  list-style: none;
  margin: 0;
  padding: 5px;
}
.dropdown-popup__option {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 36px;
  padding: 8px 10px;
  border-radius: 7px;
  font-size: calc(14px * var(--fx-font-scale));
  overflow-wrap: anywhere;
  cursor: pointer;
}
.dropdown-popup__option > * + * {
  margin-left: 12px;
}
.dropdown-popup__option[aria-disabled='true'] {
  opacity: 0.5;
  cursor: default;
}
.dropdown-popup__option[aria-selected='true'] {
  background: #efe4d4;
  color: #5a4324;
}
.dropdown-popup__option:not([aria-disabled='true']):hover,
.dropdown-popup__list:focus .dropdown-popup__option.is-active {
  box-shadow: inset 0 0 0 1px #cbb896;
}
.dropdown-popup__check {
  flex-shrink: 0;
  color: #6b542e;
}

@media (max-width: 900px) {
  .dropdown-select__trigger {
    min-height: 44px;
  }
  .dropdown-popup {
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .dropdown-popup__mask {
    background: rgb(40 30 18 / 45%);
  }
  .dropdown-popup__panel {
    position: relative;
    inset: auto;
    width: min(100%, 520px);
    max-height: min(74vh, 560px);
    max-height: min(74dvh, 560px);
    padding-bottom: env(safe-area-inset-bottom, 0px);
    border-width: 0;
    border-radius: 16px 16px 0 0;
  }
  .dropdown-popup__header {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: space-between;
    padding: 6px 16px;
    border-bottom: 1px solid #eadfce;
  }
  .dropdown-popup__close {
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #6b542e;
    cursor: pointer;
  }
  .dropdown-popup__list {
    padding: 8px 10px 12px;
  }
  .dropdown-popup__option {
    min-height: 44px;
    font-size: calc(16px * var(--fx-font-scale));
  }
}
</style>
