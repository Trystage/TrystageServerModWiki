<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import { wikiIndex } from '../data'
import { SECTIONS, SECTION_LIST, getSectionKey, isSamePath } from '../site'

const props = defineProps<{
  headings: Array<{ id: string; text: string; level: number }>
  activeHeading: string
  readingTime: number
}>()

const route = useRoute()

const entry = computed(() =>
  wikiIndex.entries.find((item) => isSamePath(item.path, route.path)),
)
const isHome = computed(() => getSectionKey(route.path) === 'home')
const section = computed(() => {
  const key = getSectionKey(route.path)
  return key === 'home' ? null : SECTIONS[key]
})

function scrollToHeading(id: string): void {
  if (typeof document === 'undefined') return
  const target = document.getElementById(id)
  if (!target) return
  const top = target.getBoundingClientRect().top + window.scrollY - 96
  window.scrollTo({ top, behavior: 'smooth' })
  window.history.replaceState(null, '', `#${id}`)
}

function scrollToTop(): void {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <aside class="doc-aside" aria-label="页面导航">
    <div class="doc-aside__sticky">
      <nav v-if="props.headings.length" class="toc" aria-label="本页目录">
        <p class="aside-label">本页目录 <span>/ CONTENTS</span></p>
        <ul class="toc-list">
          <li
            v-for="heading in props.headings"
            :key="heading.id"
            class="toc-item"
            :class="`toc-item--h${heading.level}`"
          >
            <a
              :href="`#${heading.id}`"
              class="toc-link"
              :class="{ 'is-active': props.activeHeading === heading.id }"
              @click.prevent="scrollToHeading(heading.id)"
            >
              {{ heading.text }}
            </a>
          </li>
        </ul>
      </nav>

      <div v-else class="aside-block aside-block--empty">
        <p class="aside-label">本页目录 <span>/ CONTENTS</span></p>
        <p v-if="isHome" class="aside-empty">
          首页是站点总览，各服务器章节的完整目录可从左侧目录或
          <template v-for="(item, index) in SECTION_LIST" :key="item.key">
            <template v-if="index > 0">、</template>
            <RouteLink :to="item.href">{{ item.label }}</RouteLink>
          </template>
          进入。
        </p>
        <p v-else class="aside-empty">当前页面没有分节标题。</p>
      </div>

      <div class="aside-block">
        <p class="aside-label">文档信息 <span>/ META</span></p>
        <dl class="aside-meta">
          <div>
            <dt>章节</dt>
            <dd>{{ section?.code || '—' }}</dd>
          </div>
          <div>
            <dt>编号</dt>
            <dd>{{ entry?.docNo || '—' }}</dd>
          </div>
          <div>
            <dt>阅读</dt>
            <dd>约 {{ props.readingTime }} 分钟</dd>
          </div>
        </dl>
        <button type="button" class="to-top" @click="scrollToTop">
          返回顶部 <span aria-hidden="true">↑</span>
        </button>
      </div>
    </div>
  </aside>
</template>
