<script setup lang="ts">
import SiteHeader from '../components/SiteHeader.vue'
import SiteFooter from '../components/SiteFooter.vue'
import SearchModal from '../components/SearchModal.vue'
import MobileDrawer from '../components/MobileDrawer.vue'
import PageProgress from '../components/PageProgress.vue'
</script>

<template>
  <div class="site site--notfound">
    <SiteHeader :progress="0" />

    <main class="notfound">
      <div class="container">
        <p class="eyebrow">
          <span class="eyebrow__mark" aria-hidden="true"></span>
          <span>ERROR</span>
          <span class="slash">/</span>
          <span>页面未找到</span>
        </p>
        <p class="notfound__code" aria-hidden="true">404</p>
        <h1 class="notfound__title">这个页面不存在</h1>
        <p class="notfound__desc">
          你访问的文档可能已被移动、重命名或尚未编写。可以返回首页，或使用搜索查找需要的条目。
        </p>
        <div class="notfound__actions">
          <RouteLink to="/" class="btn btn--solid">返回首页</RouteLink>
          <RouteLink to="/2B2T/" class="btn btn--line">浏览 2B2T 文档</RouteLink>
        </div>
      </div>
    </main>

    <SiteFooter />
    <SearchModal />
    <MobileDrawer />
    <PageProgress />
  </div>
</template>
