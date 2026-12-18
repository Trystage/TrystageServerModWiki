<script setup lang="ts">
import { computed } from 'vue'
import { ClientOnly, RouteLink, useRoute } from 'vuepress/client'
import DocSidebar from './DocSidebar.vue'
import MobileNavLinks from './MobileNavLinks.vue'
import { getSidebarSection } from '../site'
import { useUi } from '../ui'

const route = useRoute()
const { navOpen, closeNav } = useUi()

const section = computed(() => getSidebarSection(route.path))
const isHome = computed(() => route.path === '/' || route.path === '/index.html')
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition name="drawer">
        <div v-if="navOpen" class="mobile-nav" role="dialog" aria-modal="true" aria-label="导航菜单">
          <div class="mobile-nav__inner">
            <MobileNavLinks @navigate="closeNav" />

            <div v-if="!isHome" class="mobile-nav__sidebar">
              <p v-if="section" class="mobile-nav__section-label">
                {{ section.code }} / {{ section.label }}
              </p>
              <DocSidebar mobile @navigate="closeNav" />
            </div>

            <RouteLink v-if="!isHome" to="/" class="mobile-nav__home" @click="closeNav">
              <span aria-hidden="true">←</span> 返回首页
            </RouteLink>
          </div>
        </div>
      </Transition>
    </Teleport>
  </ClientOnly>
</template>
