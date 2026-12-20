<script setup lang="ts">
import { RouteLink } from 'vuepress/client'
import FooterWordmark from './FooterWordmark.vue'
import { SECTION_LIST } from '../site'
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner">
      <div class="site-footer__top">
        <div class="site-footer__brand">
          <RouteLink to="/" class="footer-brand">
            <span class="footer-brand__mark" aria-hidden="true">
              <img src="https://assets.trystage.cn/T-icon-light.svg" alt="" />
            </span>
            <span class="footer-brand__text">
              <span class="footer-brand__name">TRYSTAGESERVER</span>
              <span class="footer-brand__sub">SERVER WIKI / 百科</span>
            </span>
          </RouteLink>
          <p class="site-footer__tagline">
            TrystageServer 服务器百科 — TSMP、2B2T 与小游戏的中文文档。
          </p>
        </div>

        <nav class="site-footer__nav" aria-label="页脚导航">
          <div class="site-footer__col">
            <p class="footer-label">服务器 / SERVERS</p>
            <RouteLink v-for="section in SECTION_LIST" :key="section.href" :to="section.href" class="footer-link">
              <span class="footer-link__idx">{{ section.index }}</span>
              <span>{{ section.label }}</span>
            </RouteLink>
          </div>
          <div class="site-footer__col">
            <p class="footer-label">快速入口 / QUICK</p>
            <RouteLink to="/2B2T/Recipe.html" class="footer-link">新增与简化配方</RouteLink>
            <RouteLink to="/2B2T/items/" class="footer-link">特殊物品图鉴</RouteLink>
            <RouteLink to="/" class="footer-link">返回首页</RouteLink>
          </div>
        </nav>
      </div>

      <FooterWordmark />

      <div class="site-footer__bottom">
        <span>© TrystageServer Wiki</span>
        <span>中文文档 · ZH-CN</span>
        <span>Built with VuePress</span>
      </div>
    </div>
  </footer>
</template>
