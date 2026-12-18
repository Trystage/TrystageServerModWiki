<script setup lang="ts">
defineProps<{
  small?: boolean
}>()
</script>

<template>
  <a href="/" class="brand">
    <span class="brand__mark" aria-hidden="true">
      <svg viewBox="0 0 28 28" focusable="false">
        <path d="M6 7h16v4.2h-5.6V22h-4.8V11.2H6z" fill="currentColor" />
      </svg>
    </span>
    <span class="brand__text">
      <span class="brand__name">TRYSTAGE</span>
      <span class="brand__sub">SERVER WIKI / 百科</span>
    </span>
  </a>
</template>
