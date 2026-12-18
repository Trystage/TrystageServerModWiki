<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Content, usePageFrontmatter, useRoute } from 'vuepress/client'
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import DocSidebar from '../components/DocSidebar.vue'
import DocAside from '../components/DocAside.vue'
import ItemAside from '../components/ItemAside.vue'
import DocArticle from '../components/DocArticle.vue'
import ItemArticle from '../components/ItemArticle.vue'
import HomePage from '../components/HomePage.vue'
import SearchModal from '../components/SearchModal.vue'
import MobileDrawer from '../components/MobileDrawer.vue'
import ImageLightbox from '../components/ImageLightbox.vue'
import PageProgress from '../components/PageProgress.vue'
import { wikiIndex } from '../data'
import { getSectionKey, isSamePath } from '../site'

const route = useRoute()
const fm = usePageFrontmatter()

const isHome = computed(() => getSectionKey(route.path) === 'home')
const isItem = computed(() => fm.value.pageKind === 'item')

const entry = computed(() =>
  wikiIndex.entries.find((item) => isSamePath(item.path, route.path)),
)
const readingTime = computed(() => entry.value?.readingTime ?? 1)

const headings = ref<Array<{ id: string; text: string; level: number }>>([])
const activeHeading = ref('')
const progress = ref(0)

let frame = 0

function collectHeadings(): void {
  if (typeof document === 'undefined') return
  const scope = document.querySelector('.doc-article .vp-doc')
  if (!scope) {
    headings.value = []
    activeHeading.value = ''
    return
  }

  const nodes = scope.querySelectorAll<HTMLElement>('h2[id], h3[id]')
  headings.value = Array.from(nodes).map((node) => ({
    id: node.id,
    text: (node.textContent || '').replace(/\s+/g, ' ').trim(),
    level: node.tagName === 'H2' ? 2 : 3,
  }))
  activeHeading.value = headings.value[0]?.id ?? ''
}

function updateScrollState(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return

  const scrollable = document.documentElement.scrollHeight - window.innerHeight
  progress.value = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0

  if (!headings.value.length) return

  const threshold = 140
  let current = headings.value[0]?.id ?? ''
  for (const heading of headings.value) {
    const el = document.getElementById(heading.id)
    if (el && el.getBoundingClientRect().top <= threshold) current = heading.id
  }

  if (current && current !== activeHeading.value) activeHeading.value = current
}

function onScroll(): void {
  if (frame) return
  frame = window.requestAnimationFrame(() => {
    frame = 0
    updateScrollState()
  })
}

function refreshPage(): void {
  headings.value = []
  activeHeading.value = ''
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      collectHeadings()
      updateScrollState()
    })
  })
}

onMounted(() => {
  refreshPage()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (frame) window.cancelAnimationFrame(frame)
})

watch(
  () => route.path,
  () => {
    refreshPage()
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 })
  },
  { flush: 'post' },
)
</script>

<template>
  <div class="site" :class="{ 'site--home': isHome }">
    <a class="skip-link" href="#doc-content">跳到正文</a>

    <SiteHeader :progress="progress" />

    <main id="doc-content" class="site-main">
      <HomePage v-if="isHome" />

      <div v-else class="doc-layout">
        <div class="doc-layout__inner">
          <DocSidebar class="doc-layout__sidebar" />

          <div class="doc-layout__main">
            <ItemArticle v-if="isItem" />
            <DocArticle v-else :reading-time="readingTime">
              <Content />
            </DocArticle>
          </div>

          <ItemAside v-if="isItem" class="doc-layout__aside" />
          <DocAside
            v-else
            class="doc-layout__aside"
            :headings="headings"
            :active-heading="activeHeading"
            :reading-time="readingTime"
          />
        </div>
      </div>
    </main>

    <SiteFooter />

    <SearchModal />
    <MobileDrawer />
    <ImageLightbox />
    <PageProgress />
  </div>
</template>
