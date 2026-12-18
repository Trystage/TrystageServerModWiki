<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink, usePageData, usePageFrontmatter, useRoute } from 'vuepress/client'
import { wikiIndex } from '../data'
import {
  SECTIONS,
  findAdjacentPages,
  getSectionKey,
  getSidebarGroups,
  isSamePath,
  normalizePath,
} from '../site'

const props = defineProps<{
  readingTime: number
}>()

interface Crumb {
  label: string
  to?: string
}

const route = useRoute()
const page = usePageData()
const fm = usePageFrontmatter()

const entry = computed(() =>
  wikiIndex.entries.find((item) => isSamePath(item.path, route.path)),
)
const section = computed(() => {
  const key = getSectionKey(route.path)
  return key === 'home' ? null : SECTIONS[key]
})
const kicker = computed(() => String(fm.value.kicker || entry.value?.kicker || section.value?.label || ''))
const description = computed(() => String(fm.value.description || entry.value?.description || ''))
const adjacent = computed(() => findAdjacentPages(getSidebarGroups(route.path), route.path))

const breadcrumbs = computed<Crumb[]>(() => {
  const list: Crumb[] = [{ label: '首页', to: '/' }]
  const currentSection = section.value
  if (!currentSection) return list

  if (isSamePath(route.path, currentSection.href)) {
    list.push({ label: currentSection.label })
    return list
  }

  list.push({ label: currentSection.shortLabel, to: currentSection.href })

  const isItemPage = fm.value.pageKind === 'item'
  const isItemsIndex = normalizePath(route.path) === '/2B2T/items'
  if (isItemPage || (route.path.startsWith('/2B2T/items/') && !isItemsIndex)) {
    list.push({ label: '特殊物品', to: '/2B2T/items/' })
  }

  list.push({ label: page.value.title || '文档' })
  return list
})
</script>

<template>
  <article class="doc-article">
    <header class="doc-header">
      <div class="doc-folio">
        <nav class="breadcrumbs" aria-label="面包屑">
          <template v-for="(crumb, index) in breadcrumbs" :key="`${crumb.label}-${index}`">
            <span v-if="index > 0" class="breadcrumbs__sep" aria-hidden="true">/</span>
            <RouteLink v-if="crumb.to" :to="crumb.to" class="breadcrumbs__link">{{ crumb.label }}</RouteLink>
            <span v-else class="breadcrumbs__current" aria-current="page">{{ crumb.label }}</span>
          </template>
        </nav>
        <span v-if="entry" class="doc-folio__no">DOC {{ entry.docNo }}</span>
      </div>

      <p class="eyebrow">
        <span class="eyebrow__mark" aria-hidden="true"></span>
        <span>{{ section?.code || 'WIKI' }}</span>
        <span class="slash">/</span>
        <span>{{ kicker }}</span>
      </p>

      <h1 class="doc-title">{{ page.title }}</h1>
      <p v-if="description" class="doc-lede">{{ description }}</p>

      <div class="doc-meta">
        <span class="meta-item">阅读约 {{ props.readingTime }} 分钟</span>
        <span class="meta-dot" aria-hidden="true"></span>
        <span class="meta-item">中文文档</span>
        <span class="meta-dot" aria-hidden="true"></span>
        <span class="meta-item">ZH-CN</span>
      </div>
    </header>

    <div class="vp-doc">
      <slot />
    </div>

    <footer class="doc-footer">
      <nav v-if="adjacent.prev || adjacent.next" class="pager" aria-label="翻页导航">
        <RouteLink
          v-if="adjacent.prev?.link"
          :to="adjacent.prev.link"
          class="pager__item pager__item--prev"
        >
          <span class="pager__dir"><span aria-hidden="true">←</span> 上一页</span>
          <span class="pager__title">{{ adjacent.prev.text }}</span>
        </RouteLink>
        <span v-else class="pager__spacer" aria-hidden="true"></span>

        <RouteLink
          v-if="adjacent.next?.link"
          :to="adjacent.next.link"
          class="pager__item pager__item--next"
        >
          <span class="pager__dir">下一页 <span aria-hidden="true">→</span></span>
          <span class="pager__title">{{ adjacent.next.text }}</span>
        </RouteLink>
      </nav>

      <div class="doc-end">
        <span>END OF DOCUMENT</span>
        <span>{{ entry?.docNo || 'TRYSTAGE / WIKI' }}</span>
      </div>
    </footer>
  </article>
</template>
