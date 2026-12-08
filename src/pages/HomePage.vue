<script setup lang="ts">
/**
 * 首页：品牌头、热点轮播、近期/往期宗族动态。
 * 使用场景：AppTabBar「首页」Tab；数据来自 `mock/home`。
 */
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { homeBanners, homeHotEvents, homePastEvents, type HomeEvent } from '../mock/home'
import ScrollPage from '../components/ScrollPage.vue'
import HomeEventDetail from '../components/HomeEventDetail.vue'
import { useToast } from '../composables/useToast'

/** Toast 的 show；「全部事件」未开放时提示。 */
const { show } = useToast()
/** Vite BASE_URL，相对路径兼容微信 WebView。 */
const assetBase = import.meta.env.BASE_URL || './'
/** 页头品牌图完整 URL。 */
const brandUrl = `${assetBase}brand-icon.jpg`.replace(/([^:]\/)\/+/g, '$1')

/** 当前轮播帧下标。 */
const active = ref(0)
/** 自动轮播定时器；卸载时清除。 */
let timer: ReturnType<typeof setInterval> | null = null
/** 当前打开的事件详情；null 表示列表态。 */
const selectedEvent = ref<HomeEvent | null>(null)

onMounted(() => {
  timer = setInterval(() => {
    active.value = (active.value + 1) % homeBanners.length
  }, 4200)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

/** 用途：点选圆点跳到指定轮播帧。 */
function go(index: number) {
  active.value = index
}

/** 用途：「全部事件」入口占位；二期接列表页前仅 toast。 */
function openAllEvents() {
  show('暂未开放')
}

/**
 * 用途：打开事件详情。
 * 使用说明：列表摘要两行截断，点条目进入全文。
 */
async function openEvent(event: HomeEvent) {
  selectedEvent.value = event
  await nextTick()
  const pane = document.querySelector('.scroll-page__body')
  if (pane) pane.scrollTop = 0
}

/** 用途：从详情返回列表。 */
function closeEvent() {
  selectedEvent.value = null
}

/**
 * 用途：列表预览文案，压成单段以便两行省略号生效。
 * 使用说明：详情页仍用原始 summary（保留换行）。
 */
function previewSummary(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}
</script>

<template>
  <!-- 用途：首页可滚动壳；内容：页头 + 轮播 + 事件列表 / 详情 -->
  <ScrollPage label="首页内容">
    <template #header>
      <!-- 用途：品牌页头；内容：族徽与谱名口号 -->
      <header class="page-head">
        <!-- 用途：族徽图；内容：brand-icon -->
        <img
          class="page-head__brand"
          :src="brandUrl"
          alt="峰溪陈氏"
          width="62"
          height="62"
          decoding="async"
        />
        <!-- 用途：标题文案区；内容：族名与副标题 -->
        <div class="page-head__text">
          <h1>峰溪陈氏</h1>
          <p>义门一脉 · 宗族动态</p>
        </div>
      </header>
    </template>

    <!-- 用途：事件详情；选中某条后替换列表 -->
    <HomeEventDetail
      v-if="selectedEvent"
      :event="selectedEvent"
      @back="closeEvent"
    />

    <template v-else>
      <!-- 用途：热点轮播；内容：横滑 banner + 圆点指示 -->
      <section class="banner" aria-label="轮播图">
        <!-- 用途：轮播轨道；内容：各帧文章卡片 -->
        <div class="banner__track" :style="{ transform: `translateX(-${active * 100}%)` }">
          <!-- 用途：单帧热点；内容：角标、标题、副文 -->
          <article
            v-for="item in homeBanners"
            :key="item.id"
            class="banner__slide"
            :class="`banner__slide--${item.tone}`"
          >
            <p class="banner__kicker">近期热点</p>
            <h2>{{ item.title }}</h2>
            <p>{{ item.subtitle }}</p>
          </article>
        </div>
        <!-- 用途：轮播指示点；内容：可点击切帧 -->
        <div class="banner__dots">
          <button
            v-for="(item, index) in homeBanners"
            :key="item.id"
            type="button"
            class="banner__dot"
            :class="{ 'is-active': index === active }"
            :aria-label="`第 ${index + 1} 帧`"
            @click="go(index)"
          />
        </div>
      </section>

      <!-- 用途：近期热点列表块；内容：两行摘要，点击进详情 -->
      <section class="block">
        <div class="block__head">
          <h2>近期热点</h2>
        </div>
        <ul class="event-list">
          <li v-for="item in homeHotEvents" :key="item.id">
            <!-- 用途：可点击热点条目；内容：标签、标题、两行摘要 -->
            <button type="button" class="event-list__item" @click="openEvent(item)">
              <div class="event-list__meta">
                <span class="event-list__tag">{{ item.tag }}</span>
                <time>{{ item.date }}</time>
              </div>
              <h3>{{ item.title }}</h3>
              <p class="event-list__summary">{{ previewSummary(item.summary) }}</p>
            </button>
          </li>
        </ul>
      </section>

      <!-- 用途：往期事件列表块；内容：条目 +「全部事件」入口 -->
      <section class="block">
        <div class="block__head">
          <h2>往期事件</h2>
          <!-- 用途：全部事件入口；内容：未开放时 toast -->
          <button type="button" class="block__link" @click="openAllEvents">全部事件</button>
        </div>
        <ul class="event-list event-list--past">
          <li v-for="item in homePastEvents" :key="item.id">
            <!-- 用途：可点击往期条目；内容：标签、标题、两行摘要 -->
            <button type="button" class="event-list__item" @click="openEvent(item)">
              <div class="event-list__meta">
                <span class="event-list__tag">{{ item.tag }}</span>
                <time>{{ item.date }}</time>
              </div>
              <h3>{{ item.title }}</h3>
              <p class="event-list__summary">{{ previewSummary(item.summary) }}</p>
            </button>
          </li>
        </ul>
      </section>
    </template>
  </ScrollPage>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
}
.page-head > * + * {
  margin-left: 12px;
}
.page-head__brand {
  flex-shrink: 0;
  width: 62px;
  height: 62px;
  object-fit: contain;
  display: block;
}
.page-head__text {
  min-width: 0;
}
.page-head h1 {
  margin: 0;
  font-size: calc(22px * var(--fx-font-scale));
  font-weight: 700;
  letter-spacing: 0.04em;
}
.page-head p {
  margin: 0px 0 0;
  color: #8a7760;
  font-size: calc(13px * var(--fx-font-scale));
}

.banner {
  position: relative;
  overflow: hidden;
  border-radius: 14px;
  margin-bottom: 22px;
  background: #2c2418;
}
.banner__track {
  display: flex;
  transition: transform 0.45s ease;
}
.banner__slide {
  flex: 0 0 100%;
  min-height: 148px;
  padding: 22px 20px 36px;
  color: #f7f1e8;
}
.banner__slide--ink {
  background: linear-gradient(135deg, #2c2418 0%, #5a4324 100%);
}
.banner__slide--clay {
  background: linear-gradient(135deg, #6b4a2e 0%, #a67c52 100%);
}
.banner__slide--pine {
  background: linear-gradient(135deg, #2f3d32 0%, #5c6b58 100%);
}
.banner__kicker {
  margin: 0 0 8px;
  font-size: calc(11px * var(--fx-font-scale));
  letter-spacing: 0.12em;
  opacity: 0.75;
}
.banner__slide h2 {
  margin: 0 0 8px;
  font-size: calc(20px * var(--fx-font-scale));
  font-weight: 700;
}
.banner__slide p:last-child {
  margin: 0;
  font-size: calc(13px * var(--fx-font-scale));
  line-height: 1.5;
  opacity: 0.9;
}
.banner__dots {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 10px;
  display: flex;
  justify-content: center;
}
.banner__dots > * + * {
  margin-left: 6px;
}
.banner__dot {
  width: 6px;
  height: 6px;
  border: 0;
  border-radius: 50%;
  padding: 0;
  background: rgba(247, 241, 232, 0.35);
  cursor: pointer;
}
.banner__dot.is-active {
  background: #f7f1e8;
  width: 14px;
  border-radius: 999px;
}

.block {
  margin-bottom: 22px;
}
.block__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 10px;
  padding-bottom: 6px;
  border-bottom: 1px solid #e6d9c8;
}
.block__head h2 {
  margin: 0;
  font-size: calc(16px * var(--fx-font-scale));
  font-weight: 700;
}
.block__link {
  border: 0;
  background: transparent;
  padding: 0;
  color: #8a7760;
  font-size: calc(13px * var(--fx-font-scale));
  cursor: pointer;
}
.block__link:active {
  color: #5a4324;
}

.event-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
}
.event-list > * + * {
  margin-top: 12px;
}
.event-list__item {
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  text-align: left;
  color: inherit;
  cursor: pointer;
}
.event-list__item:active {
  opacity: 0.85;
}
.event-list__item h3 {
  margin: 0 0 4px;
  font-size: calc(15px * var(--fx-font-scale));
  font-weight: 650;
}
.event-list__summary {
  margin: 0;
  font-size: calc(13px * var(--fx-font-scale));
  color: #5c4a36;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  word-break: break-word;
}
.event-list__meta {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
  font-size: calc(12px * var(--fx-font-scale));
  color: #8a7760;
}
.event-list__meta > * + * {
  margin-left: 8px;
}
.event-list__tag {
  color: #6b542e;
  letter-spacing: 0.04em;
}
.event-list--past .event-list__item h3 {
  font-weight: 600;
  color: #4a3d2e;
}
</style>
