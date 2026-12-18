<script setup lang="ts">
import { computed } from 'vue'
import { Content, RouteLink } from 'vuepress/client'
import { wikiIndex } from '../data'
import { SECTIONS, SECTION_LIST } from '../site'
import type { SectionKey } from '../types'
import { pad2 as pad } from '../utils'

const items = computed(() => [...wikiIndex.items].sort((a, b) => a.number - b.number))
const itemColumns = computed(() => {
  const half = Math.ceil(items.value.length / 2)
  return [items.value.slice(0, half), items.value.slice(half)]
})
const counts = computed<Record<string, number>>(() =>
  Object.fromEntries(wikiIndex.sections.map((section) => [section.key, section.count])),
)
const categorySummary = computed(() => {
  const map = new Map<string, { name: string; en: string; count: number }>()
  for (const item of items.value) {
    const current = map.get(item.category)
    if (current) current.count += 1
    else map.set(item.category, { name: item.category, en: item.categoryEn, count: 1 })
  }
  return [...map.values()]
})
const sections = computed(() =>
  wikiIndex.sections.map((section) => ({
    ...section,
    href: SECTIONS[section.key as Exclude<SectionKey, 'home'>].href,
  })),
)
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="container">
        <div class="hero__folio">
          <span>TRYSTAGESERVER — OFFICIAL WIKI</span>
          <span class="hero__folio-mid">服务器百科 / SERVER WIKI</span>
          <span>ZH-CN / ED. 01</span>
        </div>

        <div class="hero__grid">
          <div class="hero__lead">
            <div>
              <p class="eyebrow">
                <span class="eyebrow__mark" aria-hidden="true"></span>
                <span>SERVER WIKI</span>
                <span class="slash">/</span>
                <span>官方文档</span>
              </p>
              <h1 class="hero-title">
                服务器百科<span class="hero-title__block" aria-hidden="true"></span>
              </h1>
            </div>

            <div class="hero__bottom">
              <div class="hero__copy">
                <p class="hero-lede">
                  模组服务器、TSMP 与 2B2T 的机制、配方和物品图鉴，全部收录在这一本手册里。
                </p>
                <div class="hero-actions">
                  <a href="#directories" class="btn btn--solid">
                    浏览服务器目录 <span aria-hidden="true">↓</span>
                  </a>
                  <RouteLink to="/2B2T/Recipe.html" class="btn btn--line">
                    查看 2B2T 配方 <span aria-hidden="true">→</span>
                  </RouteLink>
                </div>
              </div>
              <p class="hero__hint">
                <kbd>Ctrl</kbd> + <kbd>K</kbd>
                <span>搜索全站文档</span>
              </p>
            </div>
          </div>

          <aside class="hero-index" aria-label="文档索引">
            <div class="hero-index__head">
              <span>文档索引</span>
              <span>INDEX</span>
            </div>

            <div class="hero-index__total">
              <span class="hero-index__num">{{ wikiIndex.documentCount }}</span>
              <span class="hero-index__unit">篇文档<br /><span>ENTRIES</span></span>
            </div>

            <ul class="hero-index__sections">
              <li v-for="section in sections" :key="section.key">
                <RouteLink :to="section.href" class="hero-index__row">
                  <span class="hero-index__code">{{ section.code }}</span>
                  <span class="hero-index__label">{{ section.label }}</span>
                  <span class="hero-index__count">{{ pad(section.count) }}</span>
                </RouteLink>
              </li>
            </ul>

            <div class="hero-index__foot">
              <span>特殊物品 / ITEMS</span>
              <span>{{ pad(wikiIndex.itemCount) }}</span>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section id="directories" class="home-section">
      <div class="container">
        <header class="section-head">
          <div class="section-head__main">
            <p class="section-head__meta"><span>01</span><span>DIRECTORIES</span></p>
            <h2 class="section-head__title">服务器目录</h2>
          </div>
          <p class="section-head__desc">
            三组服务器，三套玩法。从模组工业到无政府 PvP，选择你要查阅的章节。
          </p>
        </header>

        <div class="directory">
          <div class="directory__stack">
            <article v-for="section in [SECTIONS.modding, SECTIONS.tsmp]" :key="section.key" class="server-card">
              <div class="server-card__top">
                <span class="server-card__index">{{ section.index }}</span>
                <span class="server-card__code">{{ section.code }}</span>
              </div>

              <div class="server-card__body">
                <h3 class="server-card__title">
                  <RouteLink :to="section.href">{{ section.label }}</RouteLink>
                </h3>
                <p class="server-card__desc">{{ section.description }}</p>
              </div>

              <div class="server-card__links">
                <RouteLink v-for="link in section.quickLinks" :key="link.href" :to="link.href" class="server-card__link">
                  <span>{{ link.label }}</span>
                  <span class="server-card__arrow" aria-hidden="true">→</span>
                </RouteLink>
              </div>

              <footer class="server-card__foot">
                <span class="server-card__count">{{ pad(counts[section.key] ?? 0) }} 篇文档</span>
                <RouteLink :to="section.href" class="arrow-link">
                  进入文档 <span aria-hidden="true">→</span>
                </RouteLink>
              </footer>
            </article>
          </div>

          <article class="server-card server-card--feature">
            <div class="server-card__top">
              <span class="server-card__index">{{ SECTIONS['2b2t'].index }}</span>
              <span class="server-card__code">2B2T — ANARCHY</span>
            </div>

            <h3 class="server-card__title server-card__title--lg">
              <RouteLink :to="SECTIONS['2b2t'].href">{{ SECTIONS['2b2t'].label }}</RouteLink>
            </h3>
            <p class="server-card__desc">{{ SECTIONS['2b2t'].description }}</p>

            <div class="feature-grid">
              <div class="feature-block">
                <p class="feature-label">文档 / PAGES</p>
                <p class="feature-value">{{ pad(counts['2b2t'] ?? 0) }}</p>
                <p class="feature-note">含图鉴与 {{ pad(wikiIndex.itemCount) }} 件特殊物品</p>
              </div>
              <div class="feature-block">
                <p class="feature-label">物品分类 / BY TYPE</p>
                <ul class="feature-list">
                  <li v-for="category in categorySummary" :key="category.name">
                    <span>{{ category.name }}</span>
                    <span class="feature-list__count">{{ pad(category.count) }}</span>
                  </li>
                </ul>
              </div>
            </div>

            <div class="server-card__links server-card__links--feature">
              <RouteLink v-for="link in SECTIONS['2b2t'].quickLinks" :key="link.href" :to="link.href" class="server-card__link">
                <span>{{ link.label }}</span>
                <span class="server-card__arrow" aria-hidden="true">→</span>
              </RouteLink>
            </div>

            <footer class="server-card__foot">
              <span class="server-card__count">
                {{ pad(counts['2b2t'] ?? 0) }} 篇文档 · {{ pad(wikiIndex.itemCount) }} 件物品
              </span>
              <RouteLink :to="SECTIONS['2b2t'].href" class="arrow-link">
                进入 2B2T 文档 <span aria-hidden="true">→</span>
              </RouteLink>
            </footer>
          </article>
        </div>
      </div>
    </section>

    <section id="items" class="home-section">
      <div class="container">
        <header class="section-head">
          <div class="section-head__main">
            <p class="section-head__meta"><span>02</span><span>ITEM INDEX</span></p>
            <h2 class="section-head__title">特殊物品索引</h2>
          </div>
          <p class="section-head__desc">
            2B2T 的 {{ wikiIndex.itemCount }} 件自定义物品。按编号索引，点击条目查看属性与配方。
          </p>
        </header>

        <div class="item-index">
          <div v-for="(column, columnIndex) in itemColumns" :key="columnIndex" class="item-index__col">
            <RouteLink v-for="item in column" :key="item.path" :to="item.path" class="item-row">
              <span class="item-row__num">{{ pad(item.number) }}</span>
              <span class="item-row__main">
                <span class="item-row__name">{{ item.title }}</span>
                <span class="item-row__desc">{{ item.description }}</span>
              </span>
              <span class="item-row__cat">{{ item.category }}</span>
              <span class="item-row__arrow" aria-hidden="true">→</span>
            </RouteLink>
          </div>
        </div>
      </div>
    </section>

    <section id="about" class="home-section home-section--about">
      <div class="container">
        <header class="section-head">
          <div class="section-head__main">
            <p class="section-head__meta"><span>03</span><span>ABOUT</span></p>
            <h2 class="section-head__title">关于本百科</h2>
          </div>
          <p class="section-head__desc">这份文档是什么、包含哪些内容，以及如何快速找到需要的信息。</p>
        </header>

        <div class="about">
          <div class="about__statement">
            <p class="about__display">一本关于<br />TrystageServer 的手册。</p>
            <dl class="about__stats">
              <div>
                <dt>服务器</dt>
                <dd>{{ pad(SECTION_LIST.length) }}</dd>
              </div>
              <div>
                <dt>文档</dt>
                <dd>{{ pad(wikiIndex.documentCount) }}</dd>
              </div>
              <div>
                <dt>物品</dt>
                <dd>{{ pad(wikiIndex.itemCount) }}</dd>
              </div>
            </dl>
          </div>
          <div class="about__prose vp-doc">
            <Content />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
