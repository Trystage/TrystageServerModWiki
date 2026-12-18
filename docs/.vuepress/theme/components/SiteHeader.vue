<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import BrandMark from './BrandMark.vue'
import ThemeToggle from './ThemeToggle.vue'
import { NAV_LINKS } from '../site'
import { useUi } from '../ui'

const props = defineProps<{
  progress?: number
}>()

const route = useRoute()
const { searchOpen, navOpen, openSearch, toggleNav, closeSearch, closeNav } = useUi()

function isSectionActive(href: string): boolean {
  return route.path.toLowerCase().startsWith(href.toLowerCase())
}

function onKeydown(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openSearch()
    return
  }
  if (event.key === 'Escape') {
    closeSearch()
    closeNav()
  }
}

watch(
  () => route.path,
  () => {
    closeSearch()
    closeNav()
  },
)

watch([searchOpen, navOpen], ([searching, navigating]) => {
  if (typeof document === 'undefined') return
  document.body.classList.toggle('is-locked', searching || navigating)
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') document.body.classList.remove('is-locked')
})
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner">
      <BrandMark />

      <nav class="primary-nav" aria-label="服务器导航">
        <RouteLink
          v-for="link in NAV_LINKS"
          :key="link.href"
          :to="link.href"
          class="primary-nav__link"
          :class="{ 'is-active': isSectionActive(link.href) }"
        >
          <span class="primary-nav__idx">{{ link.index }}</span>
          <span class="primary-nav__label">{{ link.label }}</span>
        </RouteLink>
      </nav>

      <div class="site-header__actions">
        <button type="button" class="search-trigger" aria-label="搜索文档" @click="openSearch">
          <svg class="search-trigger__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <circle cx="8.6" cy="8.6" r="5.3" />
            <path d="m12.7 12.7 4 4" stroke-linecap="square" />
          </svg>
          <span class="search-trigger__label">搜索</span>
          <kbd class="search-trigger__kbd">Ctrl K</kbd>
        </button>

        <button type="button" class="header-icon-btn header-search-btn" aria-label="搜索文档" @click="openSearch">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <circle cx="8.6" cy="8.6" r="5.3" />
            <path d="m12.7 12.7 4 4" stroke-linecap="square" />
          </svg>
        </button>

        <ThemeToggle />

        <button
          type="button"
          class="header-icon-btn nav-toggle"
          :aria-label="navOpen ? '关闭菜单' : '打开菜单'"
          :aria-expanded="navOpen"
          @click="toggleNav"
        >
          <svg v-if="!navOpen" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="M3 5.5h14M3 10h14M3 14.5h14" stroke-linecap="square" />
          </svg>
          <svg v-else viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="m4 4 12 12M16 4 4 16" stroke-linecap="square" />
          </svg>
        </button>
      </div>
    </div>

    <div class="reading-progress" aria-hidden="true">
      <span class="reading-progress__bar" :style="{ width: `${Math.round((props.progress ?? 0) * 100)}%` }"></span>
    </div>
  </header>
</template>
