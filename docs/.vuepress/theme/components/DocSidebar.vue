<script setup lang="ts">
import { computed, watch, ref } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import { getSidebarGroups, getSidebarSection, isSamePath } from '../site'
import type { SidebarGroup, SidebarLink } from '../site'

const props = defineProps<{
  mobile?: boolean
}>()

const emit = defineEmits<{
  navigate: []
}>()

const route = useRoute()
const groups = computed<SidebarGroup[]>(() => getSidebarGroups(route.path))
const section = computed(() => getSidebarSection(route.path))

const collapsed = ref<Record<string, boolean>>({})

function groupKey(group: SidebarGroup, item: SidebarLink): string {
  return `${group.text}::${item.text}`
}

/** Nested lists are open by default, except on the home directory where
 *  every server starts collapsed so the tree stays compact. */
function isOpen(group: SidebarGroup, item: SidebarLink): boolean {
  const value = collapsed.value[groupKey(group, item)]
  return value === undefined ? section.value !== null : !value
}

function toggle(group: SidebarGroup, item: SidebarLink): void {
  const key = groupKey(group, item)
  collapsed.value = { ...collapsed.value, [key]: !collapsed.value[key] }
}

function isActive(link?: string): boolean {
  return Boolean(link && isSamePath(link, route.path))
}

function hasActiveChild(item: SidebarLink): boolean {
  return Boolean(item.items?.some((child) => isActive(child.link)))
}

watch(
  () => route.path,
  () => {
    const next = { ...collapsed.value }
    for (const group of groups.value) {
      for (const item of group.items) {
        if (item.items && hasActiveChild(item)) next[groupKey(group, item)] = false
      }
    }
    collapsed.value = next
  },
  { immediate: true },
)

function onNavigate(): void {
  emit('navigate')
}
</script>

<template>
  <aside class="doc-sidebar" :class="{ 'doc-sidebar--mobile': props.mobile }">
    <div v-if="!props.mobile && section" class="sidebar-head">
      <p class="sidebar-head__meta">
        <span>{{ section.index }}</span>
        <span class="slash">/</span>
        <span>{{ section.code }}</span>
      </p>
      <p class="sidebar-head__title">{{ section.label }}</p>
      <p class="sidebar-head__desc">{{ section.description }}</p>
    </div>

    <nav class="sidebar-nav" aria-label="文档目录">
      <div v-for="group in groups" :key="group.text" class="sidebar-group">
        <p class="sidebar-group__title">
          <span>{{ group.text }}</span>
          <span class="sidebar-group__en">{{ group.en }}</span>
        </p>

        <ul class="sidebar-list">
          <li v-for="item in group.items" :key="item.text">
            <template v-if="item.items && !item.link">
              <button
                type="button"
                class="sidebar-toggle"
                :aria-expanded="isOpen(group, item)"
                @click="toggle(group, item)"
              >
                <span class="sidebar-toggle__chevron" :class="{ 'is-open': isOpen(group, item) }" aria-hidden="true">
                  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4">
                    <path d="m4 2.5 3.5 3.5L4 9.5" stroke-linecap="square" />
                  </svg>
                </span>
                <span class="sidebar-toggle__text">{{ item.text }}</span>
                <span v-if="item.en" class="sidebar-toggle__en">{{ item.en }}</span>
              </button>

              <ul v-show="isOpen(group, item)" class="sidebar-sublist">
                <li v-for="child in item.items" :key="child.link || child.text">
                  <RouteLink
                    v-if="child.link"
                    :to="child.link"
                    class="sidebar-link sidebar-link--sub"
                    :class="{ 'is-active': isActive(child.link) }"
                    @click="onNavigate"
                  >
                    <span v-if="child.badge" class="sidebar-link__num">{{ child.badge }}</span>
                    <span class="sidebar-link__text">{{ child.text }}</span>
                  </RouteLink>
                </li>
              </ul>
            </template>

            <template v-else-if="item.link">
              <RouteLink
                :to="item.link"
                class="sidebar-link"
                :class="{ 'is-active': isActive(item.link) }"
                @click="onNavigate"
              >
                <span class="sidebar-link__text">{{ item.text }}</span>
                <span v-if="item.en" class="sidebar-link__en">{{ item.en }}</span>
                <span v-if="item.badge" class="sidebar-link__badge">{{ item.badge }}</span>
              </RouteLink>

              <ul v-if="item.items" class="sidebar-sublist">
                <li v-for="child in item.items" :key="child.link || child.text">
                  <RouteLink
                    v-if="child.link"
                    :to="child.link"
                    class="sidebar-link sidebar-link--sub"
                    :class="{ 'is-active': isActive(child.link) }"
                    @click="onNavigate"
                  >
                    <span v-if="child.badge" class="sidebar-link__num">{{ child.badge }}</span>
                    <span class="sidebar-link__text">{{ child.text }}</span>
                  </RouteLink>
                </li>
              </ul>
            </template>
          </li>
        </ul>
      </div>
    </nav>

    <div class="sidebar-foot">
      <RouteLink to="/" class="sidebar-home-link" @click="onNavigate">
        <span aria-hidden="true">←</span> 返回首页
      </RouteLink>
    </div>
  </aside>
</template>
