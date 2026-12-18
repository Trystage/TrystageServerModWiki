<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ClientOnly, useRouter } from 'vuepress/client'
import { wikiIndex } from '../data'
import { SECTIONS } from '../site'
import { useUi } from '../ui'
import type { DocEntry } from '../types'

interface SearchItem {
  entry: DocEntry
  score: number
  order: number
}

const { searchOpen, closeSearch } = useUi()
const router = useRouter()

const query = ref('')
const activeIndex = ref(0)
const inputEl = ref<HTMLInputElement | null>(null)
const resultEls = ref<HTMLElement[]>([])

const tokens = computed(() =>
  query.value
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean),
)

const results = computed<SearchItem[]>(() => {
  const terms = tokens.value
  const items: SearchItem[] = []

  wikiIndex.entries.forEach((entry, order) => {
    if (entry.section === 'home') return
    const title = `${entry.title} ${entry.kicker}`.toLowerCase()
    const description = entry.description.toLowerCase()
    const haystack = `${title} ${description} ${entry.sectionLabel.toLowerCase()} ${entry.search.toLowerCase()}`

    let score = 0
    if (terms.length === 0) {
      score = 1
    } else {
      for (const term of terms) {
        if (!haystack.includes(term)) return
        if (title.includes(term)) score += 100
        if (title.startsWith(term)) score += 20
        if (description.includes(term)) score += 30
        score += 5
      }
    }

    items.push({ entry, score, order })
  })

  return items.sort((a, b) => b.score - a.score || a.order - b.order)
})

const resultCount = computed(() => results.value.length)

function sectionCode(entry: DocEntry): string {
  return entry.section === 'home' ? 'HOME' : SECTIONS[entry.section].code
}

function highlight(text: string): Array<{ text: string; match: boolean }> {
  const terms = tokens.value
  if (!terms.length) return [{ text, match: false }]

  const escaped = [...terms]
    .sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (!escaped.length) return [{ text, match: false }]

  try {
    const regex = new RegExp(`(${escaped.join('|')})`, 'ig')
    return text
      .split(regex)
      .filter((part) => part.length > 0)
      .map((part) => ({ text: part, match: regex.test(part) && terms.some((term) => part.toLowerCase() === term) }))
  } catch {
    return [{ text, match: false }]
  }
}

function go(entry: DocEntry): void {
  closeSearch()
  router.push(entry.path)
}

function moveActive(delta: number): void {
  if (!results.value.length) return
  const next = Math.min(results.value.length - 1, Math.max(0, activeIndex.value + delta))
  activeIndex.value = next
  nextTick(() => {
    resultEls.value[next]?.scrollIntoView({ block: 'nearest' })
  })
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveActive(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveActive(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const target = results.value[activeIndex.value]
    if (target) go(target.entry)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    closeSearch()
  }
}

watch(query, () => {
  activeIndex.value = 0
})

watch(searchOpen, async (isOpen) => {
  if (isOpen) {
    query.value = ''
    activeIndex.value = 0
    await nextTick()
    inputEl.value?.focus()
  }
})
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition name="overlay">
      <div v-if="searchOpen" class="search-overlay" @mousedown.self="closeSearch">
        <section
          class="search-panel"
          role="dialog"
          aria-modal="true"
          aria-label="搜索文档"
          @keydown="onKeydown"
        >
          <header class="search-panel__head">
            <p class="search-panel__label">
              <span class="eyebrow__mark" aria-hidden="true"></span>
              SEARCH / 站内搜索
            </p>
            <button type="button" class="icon-button" aria-label="关闭搜索" @click="closeSearch">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                <path d="m4 4 12 12M16 4 4 16" stroke-linecap="square" />
              </svg>
            </button>
          </header>

          <div class="search-field">
            <svg class="search-field__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <circle cx="8.6" cy="8.6" r="5.3" />
              <path d="m12.7 12.7 4 4" stroke-linecap="square" />
            </svg>
            <input
              ref="inputEl"
              v-model="query"
              class="search-field__input"
              type="search"
              placeholder="搜索物品、配方或机制…"
              aria-label="搜索文档"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
            />
            <button v-if="query" type="button" class="search-clear" @click="query = ''">清除</button>
            <kbd class="search-field__kbd">ESC</kbd>
          </div>

          <div class="search-body">
            <div v-if="results.length" class="search-results" role="listbox" aria-label="搜索结果">
              <button
                v-for="(item, index) in results"
                :key="item.entry.path"
                :ref="(el) => { resultEls[index] = el as HTMLElement }"
                type="button"
                class="search-result"
                :class="{ 'is-active': index === activeIndex }"
                role="option"
                :aria-selected="index === activeIndex"
                @mouseenter="activeIndex = index"
                @click="go(item.entry)"
              >
                <span class="search-result__marker" aria-hidden="true"></span>
                <span class="search-result__main">
                  <span class="search-result__title">
                    <template v-for="(part, partIndex) in highlight(item.entry.title)" :key="partIndex">
                      <mark v-if="part.match">{{ part.text }}</mark>
                      <span v-else>{{ part.text }}</span>
                    </template>
                  </span>
                  <span class="search-result__desc">
                    <template v-for="(part, partIndex) in highlight(item.entry.description)" :key="partIndex">
                      <mark v-if="part.match">{{ part.text }}</mark>
                      <span v-else>{{ part.text }}</span>
                    </template>
                  </span>
                </span>
                <span class="search-result__meta">
                  <span class="search-result__code">{{ sectionCode(item.entry) }}</span>
                  <span class="search-result__doc">{{ item.entry.docNo }}</span>
                </span>
                <span class="search-result__arrow" aria-hidden="true">→</span>
              </button>
            </div>

            <div v-else class="search-empty">
              <p class="search-empty__code">NO RESULT</p>
              <p class="search-empty__title">没有找到与“{{ query.trim() }}”匹配的文档</p>
              <p class="search-empty__hint">试试更短的关键词，或直接输入物品名称，例如“幸运镐”。</p>
            </div>
          </div>

          <footer class="search-panel__foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
            <span><kbd>Enter</kbd> 打开</span>
            <span><kbd>Esc</kbd> 关闭</span>
            <span class="search-panel__count">{{ resultCount }} 条结果</span>
          </footer>
        </section>
      </div>
    </Transition>
    </Teleport>
  </ClientOnly>
</template>
