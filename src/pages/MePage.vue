<script setup lang="ts">
import BrandMark from '../components/BrandMark.vue'
import { useToast } from '../composables/useToast'

const { show } = useToast()
const assetBase = import.meta.env.BASE_URL || './'
const logoUrl = `${assetBase}brand-icon.jpg`

const entries = [
  { id: 'profile', label: '个人资料' },
  { id: 'family', label: '我的房系' },
  { id: 'photos', label: '我的照片' },
  { id: 'messages', label: '嘱托与留言' },
  { id: 'settings', label: '设置' },
]

function onEntry() {
  show('暂未开放')
}
</script>

<template>
  <div class="me-page">
    <header class="profile" role="button" tabindex="0" @click="onEntry" @keydown.enter="onEntry">
      <img class="profile__avatar" :src="logoUrl" width="56" height="56" alt="" />
      <div>
        <h1>族人访客</h1>
        <p>登录与身份绑定暂未开放</p>
      </div>
    </header>

    <ul class="menu">
      <li v-for="item in entries" :key="item.id">
        <button type="button" class="menu__item" @click="onEntry">
          <span>{{ item.label }}</span>
          <span class="menu__arrow" aria-hidden="true">›</span>
        </button>
      </li>
    </ul>

    <!-- 手机红框：菜单下方品牌图；PC 由侧栏左下角展示 -->
    <BrandMark class="me-page__brand" variant="floor" />
  </div>
</template>

<style scoped>
.me-page {
  padding: 16px 16px 28px;
  max-width: 720px;
  margin: 0 auto;
}
.profile {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 2px 18px;
  cursor: pointer;
}
.profile__avatar {
  width: 56px;
  height: 56px;
  background: #e8e0d4;
}
.profile h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
.profile p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #8a7760;
}

.menu {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid #e6d9c8;
}
.menu__item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border: 0;
  border-bottom: 1px solid #e6d9c8;
  background: transparent;
  padding: 14px 2px;
  text-align: left;
  color: #2c2418;
  font-size: 15px;
  cursor: pointer;
}
.menu__item:active {
  background: #f3ebe0;
}
.menu__arrow {
  color: #b09a80;
  font-size: 18px;
  line-height: 1;
}
@media (min-width: 901px) {
  .me-page__brand {
    display: none;
  }
}
</style>
