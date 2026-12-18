<script setup lang="ts">
import { toggleTheme } from '../theme-mode'
</script>

<template>
  <button
    type="button"
    class="theme-toggle"
    aria-label="切换浅色 / 深色主题"
    title="切换浅色 / 深色主题"
    @click="toggleTheme"
  >
    <span class="theme-toggle__icon" aria-hidden="true">
      <svg class="theme-toggle__sun" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="10" cy="10" r="3.4" />
        <path d="M10 1.8v2.1M10 16.1v2.1M1.8 10h2.1M16.1 10h2.1M4.2 4.2l1.5 1.5M14.3 14.3l1.5 1.5M15.8 4.2l-1.5 1.5M5.7 14.3l-1.5 1.5" stroke-linecap="square" />
      </svg>
      <svg class="theme-toggle__moon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M16.3 12.1A6.7 6.7 0 0 1 7.9 3.7a6.7 6.7 0 1 0 8.4 8.4Z" stroke-linejoin="round" />
      </svg>
    </span>
    <span class="theme-toggle__label" aria-hidden="true">
      <span class="theme-toggle__light">浅色</span>
      <span class="theme-toggle__dark">深色</span>
    </span>
  </button>
</template>
