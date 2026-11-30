<script setup lang="ts">
import { computed } from 'vue'
import BrandMark from '../components/BrandMark.vue'
import { mockVotes, voteIntro } from '../mock/votes'
import { useToast } from '../composables/useToast'
import ScrollPage from '../components/ScrollPage.vue'

const { show } = useToast()

const activeVotes = computed(() => mockVotes.filter((v) => v.status === 'active'))
const expiredVotes = computed(() => mockVotes.filter((v) => v.status === 'expired'))

function onCreateVote() {
  show('暂未开放')
}
</script>

<template>
  <ScrollPage label="投票内容">
    <template #header>
      <header class="page-head">
        <BrandMark class="page-head__mark" />
        <div class="page-head__text">
          <h1>投票</h1>
          <p>族务共议</p>
        </div>
      </header>
    </template>

    <button type="button" class="create-btn" @click="onCreateVote">发起投票</button>

    <p class="intro">{{ voteIntro }}</p>

    <section class="block">
      <div class="block__head">
        <h2>正在进行中</h2>
        <span>{{ activeVotes.length }}</span>
      </div>
      <ul class="vote-list">
        <li v-for="item in activeVotes" :key="item.id" class="vote-list__item">
          <div class="vote-list__top">
            <h3>{{ item.title }}</h3>
            <span class="badge badge--active">进行中</span>
          </div>
          <p>{{ item.summary }}</p>
          <div class="vote-list__meta">
            <span>截止 {{ item.deadline }}</span>
            <span>{{ item.participants }} 人参与</span>
          </div>
          <div class="vote-list__options">
            <span v-for="opt in item.options" :key="opt">{{ opt }}</span>
          </div>
        </li>
      </ul>
    </section>

    <section class="block">
      <div class="block__head">
        <h2>已过期</h2>
        <span>{{ expiredVotes.length }}</span>
      </div>
      <ul class="vote-list">
        <li v-for="item in expiredVotes" :key="item.id" class="vote-list__item is-expired">
          <div class="vote-list__top">
            <h3>{{ item.title }}</h3>
            <span class="badge">已结束</span>
          </div>
          <p>{{ item.summary }}</p>
          <div class="vote-list__meta">
            <span>截止 {{ item.deadline }}</span>
            <span>{{ item.participants }} 人参与</span>
          </div>
        </li>
      </ul>
    </section>

    <section class="block about">
      <div class="block__head">
        <h2>作用说明</h2>
      </div>
      <p>群策群力，投票表决。</p>
      <p class="about__detail">
        用于凝聚各房意见、公开议事过程。正式投票与实名核验功能将在后续版本开放。
      </p>
    </section>
  </ScrollPage>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  gap: 12px;
}
.page-head__text {
  min-width: 0;
}
.page-head h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
}
.page-head p {
  margin: 4px 0 0;
  color: #8a7760;
  font-size: 13px;
}
@media (min-width: 901px) {
  .page-head__mark {
    display: none;
  }
}

.create-btn {
  width: 100%;
  border: 0;
  border-radius: 12px;
  padding: 12px 16px;
  background: #6b542e;
  color: #fffaf3;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  letter-spacing: 0.06em;
}
.create-btn:active {
  background: #5a4324;
}

.intro {
  margin: 12px 0 20px;
  font-size: 13px;
  line-height: 1.65;
  color: #5c4a36;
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
.block__head span {
  font-size: 12px;
  color: #8a7760;
}

.vote-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
}
.vote-list__item {
  padding: 12px 0;
  border-bottom: 1px dashed #e6d9c8;
}
.vote-list__item:last-child {
  border-bottom: 0;
}
.vote-list__item.is-expired {
  opacity: 0.78;
}
.vote-list__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 6px;
}
.vote-list__top h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  line-height: 1.4;
}
.vote-list__item p {
  margin: 0 0 8px;
  font-size: 13px;
  color: #5c4a36;
  line-height: 1.55;
}
.vote-list__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  font-size: 12px;
  color: #8a7760;
  margin-bottom: 8px;
}
.vote-list__options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.vote-list__options span {
  font-size: 12px;
  color: #6b542e;
  background: #f0e6d6;
  border-radius: 999px;
  padding: 3px 9px;
}

.badge {
  flex-shrink: 0;
  font-size: 11px;
  color: #8a7760;
  border: 1px solid #d9cbb8;
  border-radius: 999px;
  padding: 2px 8px;
}
.badge--active {
  color: #5a4324;
  border-color: #c4a882;
  background: #f3ebe0;
}

.about p {
  margin: 0 0 8px;
  font-size: 14px;
  color: #2c2418;
}
.about__detail {
  font-size: 13px !important;
  color: #5c4a36 !important;
  line-height: 1.65;
}
</style>
