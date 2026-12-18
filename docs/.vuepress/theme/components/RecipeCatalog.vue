<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouteLink } from 'vuepress/client'
import { wikiIndex } from '../data'
import { pad2 as pad, resolveImagePath } from '../utils'

const items = computed(() => [...wikiIndex.items].sort((a, b) => a.number - b.number))

// Item images are stored relative to docs/2B2T/items/ (the same semantics the
// markdown image in item pages uses), so normalise them to the emitted URL.
function imageUrl(value: string): string {
  return resolveImagePath(value)
}

const categories = computed(() => {
  const list: Array<{ name: string; en: string; count: number }> = []
  for (const item of items.value) {
    const existing = list.find((category) => category.name === item.category)
    if (existing) existing.count += 1
    else list.push({ name: item.category, en: item.categoryEn, count: 1 })
  }
  return list
})

const active = ref('全部')
const filteredItems = computed(() =>
  active.value === '全部' ? items.value : items.value.filter((item) => item.category === active.value),
)
</script>

<template>
  <div class="recipe-catalog">
    <div class="recipe-catalog__bar">
      <div class="filter-row" role="group" aria-label="按类型筛选配方">
        <button
          type="button"
          class="filter-btn"
          :class="{ 'is-active': active === '全部' }"
          :aria-pressed="active === '全部'"
          @click="active = '全部'"
        >
          全部 <span>{{ pad(items.length) }}</span>
        </button>
        <button
          v-for="category in categories"
          :key="category.name"
          type="button"
          class="filter-btn"
          :class="{ 'is-active': active === category.name }"
          :aria-pressed="active === category.name"
          @click="active = category.name"
        >
          {{ category.name }} <span>{{ pad(category.count) }}</span>
        </button>
      </div>
      <p class="recipe-catalog__count">{{ pad(filteredItems.length) }} / {{ pad(items.length) }} ITEMS</p>
    </div>

    <div class="recipe-grid">
      <article v-for="item in filteredItems" :key="item.path" class="recipe-card">
        <header class="recipe-card__top">
          <span class="recipe-card__no">
            <RouteLink :to="item.path">R-{{ pad(item.number) }}</RouteLink>
          </span>
          <span class="recipe-card__cat">{{ item.categoryEn }}</span>
        </header>

        <RouteLink :to="item.path" class="recipe-card__plate" :aria-label="`查看 ${item.title}`" tabindex="-1">
          <img :src="imageUrl(item.image)" :alt="item.title" loading="lazy" />
        </RouteLink>

        <div class="recipe-card__body">
          <h3 class="recipe-card__title">
            <RouteLink :to="item.path" class="recipe-card__hit">{{ item.title }}</RouteLink>
          </h3>

          <p class="recipe-card__desc">{{ item.description }}</p>

          <div v-if="item.effects.length" class="chip-row">
            <span v-for="effect in item.effects" :key="effect" class="chip">{{ effect }}</span>
          </div>

          <div class="recipe-card__ingredients">
            <span class="recipe-card__label">材料</span>
            <span v-for="ingredient in item.recipe" :key="ingredient.name" class="ingredient-chip">
              {{ ingredient.name }}<span v-if="ingredient.count"> ×{{ ingredient.count }}</span>
            </span>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>
