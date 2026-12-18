<script setup lang="ts">
import { computed } from 'vue'
import { RouteLink, useRoute } from 'vuepress/client'
import { wikiIndex } from '../data'
import { isSamePath } from '../site'

const route = useRoute()

const current = computed(() =>
  wikiIndex.items.find((item) => isSamePath(item.path, route.path)),
)
const related = computed(() =>
  wikiIndex.items
    .filter(
      (item) =>
        item.category === current.value?.category && item.number !== current.value?.number,
    )
    .slice(0, 4),
)

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function scrollToTop(): void {
  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <aside class="doc-aside item-aside" aria-label="物品导航">
    <div class="doc-aside__sticky">
      <div class="aside-block">
        <p class="aside-label">同类物品 <span>/ RELATED</span></p>
        <ul v-if="related.length" class="related-list">
          <li v-for="item in related" :key="item.path">
            <RouteLink :to="item.path" class="related-link">
              <span class="related-link__num">{{ pad(item.number) }}</span>
              <span class="related-link__name">{{ item.title }}</span>
              <span class="related-link__arrow" aria-hidden="true">→</span>
            </RouteLink>
          </li>
        </ul>
        <p v-else class="aside-empty">该分类下暂无其他条目。</p>
        <RouteLink to="/2B2T/items/" class="aside-text-link">
          查看全部物品 <span aria-hidden="true">→</span>
        </RouteLink>
      </div>

      <div class="aside-block">
        <p class="aside-label">物品信息 <span>/ ITEM</span></p>
        <dl class="aside-meta">
          <div>
            <dt>类型</dt>
            <dd>{{ current?.category || '—' }}</dd>
          </div>
          <div>
            <dt>编号</dt>
            <dd>{{ pad(current?.number ?? 0) }}</dd>
          </div>
          <div>
            <dt>属性</dt>
            <dd>{{ current?.effects.length ?? 0 }} 项</dd>
          </div>
          <div>
            <dt>材料</dt>
            <dd>{{ current?.recipe.length ?? 0 }} 种</dd>
          </div>
        </dl>
        <button type="button" class="to-top" @click="scrollToTop">
          返回顶部 <span aria-hidden="true">↑</span>
        </button>
      </div>
    </div>
  </aside>
</template>
