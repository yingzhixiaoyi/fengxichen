<script setup lang="ts">
/**
 * 人物详情卡：头像、名录、世系关系、行传、嘱托。
 * 使用场景：GenealogyPage 右侧/下方详情面板。
 */
import { computed } from 'vue'
import type { Person } from '../type'
import PhotoSlot from './PhotoSlot.vue'
import { displayFamilyName } from '../utils/displayName'
import { buildKinshipFields } from '../utils/kinshipFields'
import { lineageRelationLines } from '../utils/lineageRelation'
import { buildNameListFields } from '../utils/parseNameList'

const props = defineProps<{
  person: Person | null
  peopleById?: Map<string, Person>
}>()

/**
 * 去掉行传里无内容的标签占位，例如「字 ，」「行 ，」「配 氏」。
 */
function stripEmptyResumeLabels(text: string): string {
  return text
    .replace(/字\s*[，,]\s*/g, '')
    .replace(/行\s*[，,]\s*/g, '')
    .replace(/(?:继|续|三)?配\s*氏\s*[，,]?\s*/g, '')
    .replace(/^[，、；\s]+/g, '')
    .replace(/[，、；]{2,}/g, '，')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/**
 * 行传分行：
 * - 先去掉空「字 / 行 / 配氏」占位
 * - 句号处分段
 * - 「娶 / 继娶 / 续娶 / 配 / 继配 / 生子 / 生女」等另起一行
 */
function formatResume(text: string): string {
  const trimmed = stripEmptyResumeLabels(text)
  if (!trimmed) return ''

  // 不用 lookbehind：旧版 Safari / 微信 WebView 会报 invalid group specifier name
  return trimmed
    .replace(/\r\n/g, '\n')
    .replace(/([。！？])\s*/g, '$1\n')
    .replace(/[，、；]?(续娶|继娶|继配|生子|生女|娶|配)/g, (whole, keyword, offset, full) => {
      if (keyword === '配') {
        const idx = offset + whole.length - keyword.length
        const prev = idx > 0 ? full.charAt(idx - 1) : ''
        if (prev === '字' || prev === '名') return whole
      }
      return `\n${keyword}`
    })
    .replace(/\n+/g, '\n')
    .trim()
    .split('\n')
    .join('\n\n')
}

/** 名录字段：祖父/父/兄弟 + 谱名/字/配氏等。 */
const nameFields = computed(() => {
  if (!props.person) return []
  const kinship = props.peopleById
    ? buildKinshipFields(props.person, props.peopleById)
    : []
  const personal =
    props.person.nameList || props.person.resume
      ? buildNameListFields(
          props.person.nameList || props.person.name,
          props.person.name,
          props.person.resume,
        )
      : []
  return [...kinship, ...personal]
})

/** 世系关系分段文案（胡公/旺公/思升/维吉）。 */
const lineageLines = computed(() =>
  props.person?.generation ? lineageRelationLines(props.person.generation) : [],
)
</script>

<template>
  <!-- 用途：人物详情侧栏；内容：头像名录行传或空态 -->
  <aside class="person-card">
    <template v-if="person">
      <!-- 用途：详情头；内容：大头像与姓名世次 -->
      <header class="person-card__head">
        <PhotoSlot
          :src="person.photo"
          :name="person.name"
          :generation="person.generation"
          size="lg"
        />
        <div>
          <h2 class="person-card__name">{{ person.name }}</h2>
          <p class="person-card__meta">
            <span v-if="person.generation">第 {{ person.generation }} 世</span>
            <span v-if="person.alias"> · {{ person.alias }}</span>
          </p>
          <p v-if="lineageLines.length" class="person-card__lineage">
            <span v-for="(line, i) in lineageLines" :key="i" class="person-card__lineage-item">{{
              line
            }}</span>
          </p>
          <p class="person-card__family">{{ displayFamilyName(person.familyName) }}</p>
        </div>
      </header>

      <div v-if="$slots.actions" class="person-card__actions">
        <slot name="actions" />
      </div>

      <section v-if="person.resume" class="person-card__section">
        <h3>行传</h3>
        <p class="person-card__resume">{{ formatResume(person.resume) }}</p>
      </section>

      <section v-if="nameFields.length" class="person-card__section">
        <h3>名录</h3>
        <dl class="name-list">
          <div v-for="field in nameFields" :key="field.label" class="name-list__row">
            <dt>{{ field.label }}</dt>
            <dd :class="{ 'is-empty': !field.value }">
              {{ field.value || '—' }}
            </dd>
          </div>
        </dl>
      </section>

      <section class="person-card__section">
        <h3>照片集（幼、青、中、老）</h3>
        <p class="person-card__hint">暂无照片</p>
      </section>

      <section class="person-card__section">
        <h3>嘱托</h3>
        <ul v-if="person.messages.length" class="person-card__messages">
          <li v-for="m in person.messages" :key="m.id">
            <div class="msg__meta">
              <strong>{{ m.author }}</strong>
              <span>{{ m.date }}</span>
              <span v-if="m.audience">· {{ m.audience }}</span>
            </div>
            <p>{{ m.text }}</p>
          </li>
        </ul>
        <p v-else class="person-card__hint">尚无嘱托</p>
      </section>
    </template>
    <p v-else class="person-card__empty">
      <span class="person-card__empty-mobile">选择上侧人物查看详情</span>
      <span class="person-card__empty-desktop">选择左侧人物查看详情</span>
    </p>
  </aside>
</template>

<style scoped>
.person-card {
  height: 100%;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 20px;
  background: #fffaf3;
  border-left: 1px solid #e6d9c8;
}
@media (max-width: 900px) {
  .person-card {
    height: auto;
    min-height: 40vh;
    overflow: visible;
    border-left: 0;
  }
}
.person-card__head {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}
.person-card__head > * + * {
  margin-left: 16px;
}
.person-card__actions {
  display: flex;
  flex-wrap: wrap;
  margin: -8px 0 0 -8px;
  width: calc(100% + 8px);
}
.person-card__actions > * {
  margin: 8px 0 0 8px;
}
.person-card__name {
  margin: 0 0 4px;
  font-size: calc(24px * var(--fx-font-scale));
  font-weight: 650;
  color: #2a2116;
}
.person-card__meta,
.person-card__family {
  margin: 0;
  color: #7a654c;
  font-size: calc(13px * var(--fx-font-scale));
}
.person-card__lineage {
  display: flex;
  flex-direction: column;
  margin: 4px 0 0;
  color: #5c4a36;
  font-size: calc(12px * var(--fx-font-scale));
  line-height: 1.45;
}
.person-card__lineage > * + * {
  margin-top: 2px;
}
.person-card__lineage-item {
  display: block;
}
.person-card__section {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid #eadfce;
}
.person-card__section h3 {
  margin: 0 0 8px;
  font-size: calc(13px * var(--fx-font-scale));
  letter-spacing: 0.04em;
  color: #8b7355;
  font-weight: 600;
}
.person-card__resume {
  margin: 0;
  line-height: 1.75;
  color: #3a2f22;
  white-space: pre-wrap;
}
.name-list {
  margin: 0;
  display: grid;
}
.name-list > * + * {
  margin-top: 8px;
}
.name-list__row {
  display: grid;
  grid-template-columns: 3.2em 1fr;
  align-items: baseline;
}
.name-list__row > * + * {
  margin-left: 10px;
}
.name-list__row dt {
  margin: 0;
  font-size: calc(12px * var(--fx-font-scale));
  color: #8b7355;
}
.name-list__row dd {
  margin: 0;
  color: #3a2f22;
}
.name-list__row dd.is-empty {
  color: #b5a48f;
}
.person-card__hint {
  margin: 0;
  font-size: calc(13px * var(--fx-font-scale));
  color: #8a7760;
  line-height: 1.6;
}
.person-card__hint code {
  font-size: calc(12px * var(--fx-font-scale));
  background: #efe6d8;
  padding: 1px 5px;
  border-radius: 4px;
}
.person-card__messages {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
}
.person-card__messages > * + * {
  margin-top: 12px;
}
.msg__meta {
  display: flex;
  font-size: calc(12px * var(--fx-font-scale));
  color: #7a654c;
  margin-bottom: 4px;
}
.msg__meta > * + * {
  margin-left: 8px;
}
.person-card__empty {
  margin-top: 40%;
  text-align: center;
  color: #9a8570;
}
.person-card__empty-desktop {
  display: none;
}
@media (min-width: 901px) {
  .person-card__empty-mobile {
    display: none;
  }
  .person-card__empty-desktop {
    display: inline;
  }
}
</style>
