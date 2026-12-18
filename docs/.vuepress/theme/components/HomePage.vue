<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink } from 'vuepress/client'
import { wikiIndex } from '../data'
import { SECTION_LIST } from '../site'
import { pad2 as pad } from '../utils'

const counts = computed<Record<string, number>>(() =>
  Object.fromEntries(wikiIndex.sections.map((section) => [section.key, section.count])),
)

const cards = computed(() =>
  SECTION_LIST.map((section) => ({
    ...section,
    count: counts.value[section.key] ?? 0,
  })),
)
</script>

<template>
  <div class="wiki-choice">
    <div class="wiki-choice__main">
      <div class="container">
        <header class="wiki-choice__head">
          <span class="wiki-choice__mark" aria-hidden="true"></span>
          <h1 class="wiki-choice__title">选择你要查看的 Wiki</h1>
        </header>

        <nav class="wiki-choice__grid" aria-label="选择服务器 Wiki">
          <RouteLink
            v-for="card in cards"
            :key="card.key"
            :to="card.href"
            class="choice-card"
          >
            <span class="choice-card__top">
              <span class="choice-card__index">{{ card.index }}</span>
              <span class="choice-card__code">{{ card.code }}</span>
            </span>

            <span class="choice-card__body">
              <span class="choice-card__name">{{ card.label }}</span>
              <span class="choice-card__desc">{{ card.description }}</span>
            </span>

            <span class="choice-card__foot">
              <span class="choice-card__count">{{ pad(card.count) }} 篇文档</span>
              <span class="choice-card__go">
                进入 <span class="choice-card__arrow" aria-hidden="true">→</span>
              </span>
            </span>
          </RouteLink>
        </nav>
      </div>
    </div>
  </div>
</template>
