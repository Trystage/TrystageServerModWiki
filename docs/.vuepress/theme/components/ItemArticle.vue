<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink, usePageData, usePageFrontmatter, useRoute } from 'vuepress/client'
import { wikiIndex } from '../data'
import { SECTIONS, getSectionKey, isSamePath } from '../site'
import { pad2 as pad, resolveImagePath } from '../utils'

const route = useRoute()
const page = usePageData()
const fm = usePageFrontmatter()

const item = computed(() => wikiIndex.items.find((entry) => isSamePath(entry.path, route.path)))
const sectionKey = computed(() => getSectionKey(route.path))
const section = computed(() => (sectionKey.value === 'home' ? null : SECTIONS[sectionKey.value]))
const sectionHref = computed(() => section.value?.href ?? '/')

const title = computed(() => item.value?.title || page.value.title || '')
const description = computed(() => item.value?.description || String(fm.value.description || ''))
const category = computed(() => item.value?.category || '特殊物品')
const categoryEn = computed(() => item.value?.categoryEn || 'ITEMS')
const effects = computed(() => item.value?.effects ?? [])
const recipe = computed(() => item.value?.recipe ?? [])
const flavor = computed(() => item.value?.flavor || '')
const trim = computed(() => item.value?.trim || '')
const image = computed(() => item.value?.image || '')
const imageUrl = computed(() => resolveImagePath(image.value))
const number = computed(() => item.value?.number ?? 0)
const step = computed(() => Math.max(1, recipe.value.length))

const breadcrumbs = computed(() => [
  { label: '首页', to: '/' },
  { label: section.value?.shortLabel ?? section.value?.label ?? '文档', to: sectionHref.value },
  { label: '特殊物品', to: `${sectionHref.value}items/` },
  { label: title.value },
])
</script>

<template>
  <article class="doc-article item-article">
    <header class="doc-header">
      <div class="doc-folio">
        <nav class="breadcrumbs" aria-label="面包屑">
          <template v-for="(crumb, index) in breadcrumbs" :key="`${crumb.label}-${index}`">
            <span v-if="index > 0" class="breadcrumbs__sep" aria-hidden="true">/</span>
            <RouteLink v-if="index < breadcrumbs.length - 1 && crumb.to" :to="crumb.to" class="breadcrumbs__link">
              {{ crumb.label }}
            </RouteLink>
            <span v-else class="breadcrumbs__current" aria-current="page">{{ crumb.label }}</span>
          </template>
        </nav>
        <span class="doc-folio__no">ITEM {{ pad(number) }}</span>
      </div>

      <p class="eyebrow">
        <span class="eyebrow__mark" aria-hidden="true"></span>
        <span>{{ section?.code }}</span>
        <span class="slash">/</span>
        <span>{{ categoryEn }}</span>
      </p>

      <h1 class="doc-title">{{ title }}</h1>
      <p v-if="description && effects.length" class="doc-lede">{{ description }}</p>

      <div class="doc-meta">
        <span class="meta-item">{{ category }}</span>
        <span class="meta-dot" aria-hidden="true"></span>
        <span v-if="effects.length" class="meta-item">{{ effects.length }} 项属性</span>
        <span v-if="effects.length" class="meta-dot" aria-hidden="true"></span>
        <span class="meta-item">{{ recipe.length }} 种合成材料</span>
      </div>
    </header>

    <section class="item-showcase" aria-label="物品概览">
      <figure class="item-plate">
        <div class="item-plate__top">
          <span class="item-plate__no">№ {{ pad(number) }}</span>
          <span class="item-plate__cat">{{ category }}</span>
        </div>
        <div class="item-plate__stage">
          <img
            v-if="imageUrl"
            :src="imageUrl"
            :alt="title"
            class="item-plate__img zoomable"
            width="460"
            height="254"
          />
        </div>
        <figcaption class="item-plate__foot">
          <span>ITEM / {{ pad(number) }}</span>
          <span>{{ categoryEn }}</span>
        </figcaption>
      </figure>

      <div class="item-spec">
        <div v-if="trim" class="spec-block">
          <p class="spec-label">纹饰 / TRIM</p>
          <p class="spec-trim">{{ trim }}</p>
        </div>

        <blockquote v-if="flavor" class="spec-flavor">
          <span class="spec-flavor__quote" aria-hidden="true">“</span>{{ flavor }}<span class="spec-flavor__quote" aria-hidden="true">”</span>
        </blockquote>

        <div class="spec-block">
          <div class="spec-label-row">
            <p class="spec-label">{{ effects.length ? '属性 / EFFECTS' : '特性 / TRAITS' }}</p>
            <span class="spec-count">{{ pad(effects.length || 1) }}</span>
          </div>

          <ul v-if="effects.length" class="effect-list">
            <li v-for="(effect, index) in effects" :key="effect" class="effect-item">
              <span class="effect-item__idx">{{ pad(index + 1) }}</span>
              <span class="effect-item__name">{{ effect }}</span>
            </li>
          </ul>
          <p v-else class="spec-trait">{{ description }}</p>
        </div>
      </div>
    </section>

    <section v-if="recipe.length" class="item-recipe" aria-labelledby="item-recipe-title">
      <header class="block-head">
        <p class="eyebrow">
          <span class="eyebrow__mark" aria-hidden="true"></span>
          <span>RECIPE</span>
          <span class="slash">/</span>
          <span>合成配方</span>
        </p>
        <h2 id="item-recipe-title" class="block-title">所需材料</h2>
      </header>

      <ul class="ingredient-list">
        <li v-for="(ingredient, index) in recipe" :key="ingredient.name" class="ingredient">
          <span class="ingredient__idx">{{ pad(index + 1) }}</span>
          <span class="ingredient__name">{{ ingredient.name }}</span>
          <span class="ingredient__count">×{{ ingredient.count ?? 1 }}</span>
        </li>
      </ul>

      <p class="item-recipe__note">
        按以上材料在 2B2T 服务器中合成。完整配方变动见
        <RouteLink to="/2B2T/Recipe.html">新增与简化合成配方</RouteLink>。
      </p>
    </section>

    <footer class="item-footer">
      <RouteLink to="/2B2T/items/" class="item-footer__link">
        <span aria-hidden="true">←</span> 返回物品图鉴
      </RouteLink>
      <RouteLink to="/2B2T/Recipe.html" class="item-footer__link">
        查看全部配方 <span aria-hidden="true">→</span>
      </RouteLink>
    </footer>
  </article>
</template>
