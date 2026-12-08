<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { homeBanners, homeHotEvents, homePastEvents } from '../mock/home'
import ScrollPage from '../components/ScrollPage.vue'
import { useToast } from '../composables/useToast'

const { show } = useToast()
const assetBase = import.meta.env.BASE_URL || './'
const brandUrl = `${assetBase}brand-icon.jpg`.replace(/([^:]\/)\/+/g, '$1')

const active = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  timer = setInterval(() => {
    active.value = (active.value + 1) % homeBanners.length
  }, 4200)
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

function go(index: number) {
  active.value = index
}

function openAllEvents() {
  show('暂未开放')
}
</script>

<template>
  <ScrollPage label="首页内容">
    <template #header>
      <header class="page-head">
        <img
          class="page-head__brand"
          :src="brandUrl"
          alt="峰溪陈氏"
          width="48"
          height="48"
          decoding="async"
        />
        <div class="page-head__text">
          <h1>峰溪陈氏</h1>
          <p>义门一脉 · 宗族动态</p>
        </div>
      </header>
    </template>

    <section class="banner" aria-label="轮播图">
      <div class="banner__track" :style="{ transform: `translateX(-${active * 100}%)` }">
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

    <section class="block">
      <div class="block__head">
        <h2>近期热点</h2>
      </div>
      <ul class="event-list">
        <li v-for="item in homeHotEvents" :key="item.id" class="event-list__item">
          <div class="event-list__meta">
            <span class="event-list__tag">{{ item.tag }}</span>
            <time>{{ item.date }}</time>
          </div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.summary }}</p>
        </li>
      </ul>
    </section>

    <section class="block">
      <div class="block__head">
        <h2>往期事件</h2>
        <button type="button" class="block__link" @click="openAllEvents">全部事件</button>
      </div>
      <ul class="event-list event-list--past">
        <li v-for="item in homePastEvents" :key="item.id" class="event-list__item">
          <div class="event-list__meta">
            <span class="event-list__tag">{{ item.tag }}</span>
            <time>{{ item.date }}</time>
          </div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.summary }}</p>
        </li>
      </ul>
    </section>
  </ScrollPage>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.page-head__brand {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  object-fit: contain;
  display: block;
}
.page-head__text {
  min-width: 0;
}
.page-head h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.04em;
}
.page-head p {
  margin: 4px 0 0;
  color: #8a7760;
  font-size: 13px;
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
  font-size: 11px;
  letter-spacing: 0.12em;
  opacity: 0.75;
}
.banner__slide h2 {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
}
.banner__slide p:last-child {
  margin: 0;
  font-size: 13px;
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
  gap: 6px;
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
  font-size: 16px;
  font-weight: 700;
}
.block__link {
  border: 0;
  background: transparent;
  padding: 0;
  color: #8a7760;
  font-size: 13px;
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
  gap: 12px;
}
.event-list__item h3 {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 650;
}
.event-list__item p {
  margin: 0;
  font-size: 13px;
  color: #5c4a36;
  line-height: 1.55;
  white-space: pre-line;
}
.event-list__meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-size: 12px;
  color: #8a7760;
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
