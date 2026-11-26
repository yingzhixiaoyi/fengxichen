<script setup lang="ts">
export type AppTab = 'home' | 'vote' | 'genealogy' | 'me'

defineProps<{
  modelValue: AppTab
}>()

defineEmits<{
  'update:modelValue': [tab: AppTab]
}>()

const tabs: { id: AppTab; label: string; icon: string }[] = [
  { id: 'home', label: '首页', icon: 'home' },
  { id: 'vote', label: '投票', icon: 'vote' },
  { id: 'genealogy', label: '族谱', icon: 'tree' },
  { id: 'me', label: '我', icon: 'me' },
]

const assetBase = import.meta.env.BASE_URL || './'
const logoUrl = `${assetBase}favicon.svg`
const brandUrl = `${assetBase}brand-icon.jpg`.replace(/([^:]\/)\/+/g, '$1')
</script>

<template>
  <nav class="tab-bar" aria-label="主导航">
    <div class="tab-bar__brand" aria-hidden="true">
      <img class="tab-bar__logo" :src="logoUrl" width="28" height="28" alt="" />
      <span class="tab-bar__brand-text">峰溪陈氏</span>
    </div>

    <div class="tab-bar__items">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="tab-bar__item"
        :class="{ 'is-active': modelValue === tab.id }"
        @click="$emit('update:modelValue', tab.id)"
      >
        <span class="tab-bar__icon" aria-hidden="true">
          <svg v-if="tab.icon === 'home'" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7">
            <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" stroke-linejoin="round" />
          </svg>
          <svg v-else-if="tab.icon === 'vote'" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7">
            <path d="M8 3h8v4H8V3Z" stroke-linejoin="round" />
            <path d="M10 7v4l-5 8h14l-5-8V7" stroke-linejoin="round" />
            <path d="M9 15h6" stroke-linecap="round" />
          </svg>
          <svg v-else-if="tab.icon === 'tree'" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7">
            <path d="M12 21V11" stroke-linecap="round" />
            <circle cx="12" cy="7" r="3.2" />
            <path d="M12 11c-3.5 1.2-5.5 3.4-6.5 6.2" stroke-linecap="round" />
            <path d="M12 11c3.5 1.2 5.5 3.4 6.5 6.2" stroke-linecap="round" />
            <circle cx="6.2" cy="17.5" r="1.6" />
            <circle cx="17.8" cy="17.5" r="1.6" />
          </svg>
          <svg v-else viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7">
            <circle cx="12" cy="8" r="3.2" />
            <path d="M5.5 19.5c1.4-3.2 3.7-4.8 6.5-4.8s5.1 1.6 6.5 4.8" stroke-linecap="round" />
          </svg>
        </span>
        <span class="tab-bar__label">{{ tab.label }}</span>
      </button>
    </div>

    <!-- PC：品牌图固定在侧栏左下角 -->
    <div class="tab-bar__foot" aria-hidden="true">
      <img class="tab-bar__brand-icon" :src="brandUrl" width="120" height="120" alt="" decoding="async" />
    </div>
  </nav>
</template>

<style scoped>
/* 手机：底部固定四栏 */
.tab-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid #e6d9c8;
  background: #fffaf3;
  box-shadow: 0 -4px 16px rgba(44, 36, 24, 0.04);
}
.tab-bar__brand,
.tab-bar__foot {
  display: none;
}
.tab-bar__items {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2px;
}
.tab-bar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  border: 0;
  background: transparent;
  color: #8a7760;
  padding: 6px 4px;
  cursor: pointer;
  border-radius: 10px;
}
.tab-bar__item.is-active {
  color: #5a4324;
  background: #f0e6d6;
}
.tab-bar__icon {
  display: grid;
  place-items: center;
  height: 24px;
}
.tab-bar__label {
  font-size: 11px;
  line-height: 1.2;
}

/* PC：左侧常驻侧栏 */
@media (min-width: 901px) {
  .tab-bar {
    position: relative;
    left: auto;
    right: auto;
    bottom: auto;
    flex-shrink: 0;
    width: 168px;
    height: 100%;
    padding: 18px 12px;
    border-top: 0;
    border-right: 1px solid #e6d9c8;
    box-shadow: none;
    background: #f3ebe0;
  }
  .tab-bar__brand {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 8px 18px;
    margin-bottom: 4px;
    border-bottom: 1px solid #e0d3c2;
  }
  .tab-bar__foot {
    display: block;
    margin-top: auto;
    padding: 16px 8px 4px;
  }
  .tab-bar__brand-icon {
    display: block;
    width: 120px;
    height: 120px;
    margin: 0 auto;
    object-fit: contain;
  }
  .tab-bar__logo {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    box-shadow: 0 0 0 1px #e0d3c2;
    background: #e8e0d4;
  }
  .tab-bar__brand-text {
    font-size: 14px;
    font-weight: 700;
    color: #2c2418;
    letter-spacing: 0.04em;
  }
  .tab-bar__items {
    display: flex;
    flex-direction: column;
    gap: 4px;
    grid-template-columns: none;
  }
  .tab-bar__item {
    flex-direction: row;
    justify-content: flex-start;
    gap: 10px;
    padding: 10px 12px;
    border-radius: 10px;
  }
  .tab-bar__item:hover {
    background: #ebe0d0;
    color: #5a4324;
  }
  .tab-bar__item.is-active {
    background: #e0d0b8;
    color: #3d2e18;
  }
  .tab-bar__icon {
    height: auto;
  }
  .tab-bar__label {
    font-size: 14px;
  }
}
</style>
