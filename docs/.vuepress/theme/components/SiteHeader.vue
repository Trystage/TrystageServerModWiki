<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute } from 'vuepress/client'
import BrandMark from './BrandMark.vue'
import ThemeToggle from './ThemeToggle.vue'
import { useUi } from '../ui'

const props = defineProps<{
  progress?: number
}>()

const route = useRoute()
const { navOpen, toggleNav, closeNav } = useUi()

// The mobile menu closes whenever the route changes.
watch(
  () => route.path,
  () => closeNav(),
)

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeNav()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  document.body.classList.toggle('is-locked', navOpen.value)
})

watch(navOpen, (open) => {
  if (typeof document !== 'undefined') document.body.classList.toggle('is-locked', open)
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
      <div class="site-header__actions">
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
