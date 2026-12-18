<script setup lang="ts">
import { computed } from 'vue'
import { ClientOnly, RouteLink, useRoute } from 'vuepress/client'
import DocSidebar from './DocSidebar.vue'
import MobileNavLinks from './MobileNavLinks.vue'
import { getSectionByPath } from '../site'
import { useUi } from '../ui'

const route = useRoute()
const { navOpen, closeNav, openSearch } = useUi()

const isHome = computed(() => route.path === '/' || route.path === '/index.html')
const section = computed(() => getSectionByPath(route.path))

function onSearch(): void {
  openSearch()
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition name="drawer">
      <div v-if="navOpen" class="mobile-nav" role="dialog" aria-modal="true" aria-label="导航菜单">
        <div class="mobile-nav__inner">
          <button type="button" class="mobile-search" @click="onSearch">
            <span class="mobile-search__label">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <circle cx="8.6" cy="8.6" r="5.3" />
                <path d="m12.7 12.7 4 4" stroke-linecap="square" />
              </svg>
              搜索文档 / SEARCH
            </span>
            <kbd>Ctrl K</kbd>
          </button>

          <MobileNavLinks @navigate="closeNav" />

          <div v-if="!isHome" class="mobile-nav__sidebar">
            <p v-if="section" class="mobile-nav__section-label">
              {{ section.code }} / {{ section.label }}
            </p>
            <DocSidebar mobile @navigate="closeNav" />
          </div>

          <div v-else class="mobile-nav__quick">
            <p class="footer-label">快速入口 / QUICK</p>
            <RouteLink to="/2B2T/Recipe.html" class="mobile-nav__quick-link" @click="closeNav">
              新增与简化配方
            </RouteLink>
            <RouteLink to="/2B2T/items/" class="mobile-nav__quick-link" @click="closeNav">
              特殊物品图鉴
            </RouteLink>
          </div>

          <RouteLink to="/" class="mobile-nav__home" @click="closeNav">
            <span aria-hidden="true">←</span> 返回首页
          </RouteLink>
        </div>
      </div>
    </Transition>
    </Teleport>
  </ClientOnly>
</template>
