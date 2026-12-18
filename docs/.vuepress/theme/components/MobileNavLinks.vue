<script setup lang="ts">
import { RouteLink, useRoute } from 'vuepress/client'
import { SECTION_LIST } from '../site'

const emit = defineEmits<{ navigate: [] }>()

const route = useRoute()

function isActive(href: string): boolean {
  return route.path.toLowerCase().startsWith(href.toLowerCase())
}
</script>

<template>
  <nav class="mobile-nav__primary" aria-label="服务器导航">
    <RouteLink
      v-for="section in SECTION_LIST"
      :key="section.href"
      :to="section.href"
      class="mobile-nav__link"
      :class="{ 'is-active': isActive(section.href) }"
      @click="emit('navigate')"
    >
      <span class="mobile-nav__idx">{{ section.index }}</span>
      <span class="mobile-nav__label">{{ section.shortLabel }}</span>
      <span class="mobile-nav__code">{{ section.code }}</span>
      <span class="mobile-nav__arrow" aria-hidden="true">→</span>
    </RouteLink>
  </nav>
</template>
