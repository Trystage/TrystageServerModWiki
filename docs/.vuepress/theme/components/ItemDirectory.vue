<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { wikiIndex } from '../data'
import { pad2 as pad, resolveImagePath } from '../utils'
import type { IndexedItem } from '../types'

interface ItemGroup {
  name: string
  en: string
  items: IndexedItem[]
}

const groups = computed<ItemGroup[]>(() => {
  const list: ItemGroup[] = []
  const sorted = [...wikiIndex.items].sort((a, b) => a.number - b.number)
  for (const item of sorted) {
    const group = list.find((entry) => entry.name === item.category)
    if (group) group.items.push(item)
    else list.push({ name: item.category, en: item.categoryEn, items: [item] })
  }
  return list
})

// Same resolution rule as RecipeCatalog: `image` is relative to 2B2T/items/.
function imageUrl(value: string): string {
  return resolveImagePath(value)
}
</script>

<template>
  <div class="item-directory">
    <section v-for="(group, index) in groups" :key="group.name" class="item-dir-group">
      <header class="item-dir-group__head">
        <div class="item-dir-group__title-wrap">
          <span class="item-dir-group__no">{{ pad(index + 1) }}</span>
          <h2 class="item-dir-group__title">{{ group.name }}</h2>
          <span class="item-dir-group__en">{{ group.en }}</span>
        </div>
        <span class="item-dir-group__count">{{ pad(group.items.length) }}</span>
      </header>

      <div class="item-dir-grid">
        <RouteLink v-for="item in group.items" :key="item.path" :to="item.path" class="item-card">
          <div class="item-card__plate">
            <span class="item-card__no">#{{ pad(item.number) }}</span>
            <img :src="imageUrl(item.image)" :alt="item.title" loading="lazy" />
          </div>

          <div class="item-card__body">
            <div class="item-card__top">
              <span class="item-card__cat">{{ item.categoryEn }}</span>
              <span class="item-card__arrow" aria-hidden="true">→</span>
            </div>
            <h3 class="item-card__title">{{ item.title }}</h3>
            <p class="item-card__desc">{{ item.description }}</p>

            <div v-if="item.effects.length" class="chip-row">
              <span v-for="effect in item.effects" :key="effect" class="chip">{{ effect }}</span>
            </div>

            <span class="item-card__more">查看详情</span>
          </div>
        </RouteLink>
      </div>
    </section>
  </div>
</template>
