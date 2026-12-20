<script setup lang="ts">
defineProps<{
  small?: boolean
}>()
</script>

<template>
  <a href="/" class="brand">
    <span class="brand__mark" aria-hidden="true">
      <img src="https://assets.trystage.cn/T-icon-light.svg" alt="" />
    </span>
    <span class="brand__text">
      <span class="brand__name">TRYSTAGE</span>
      <span class="brand__sub">SERVER WIKI / 百科</span>
    </span>
  </a>
</template>
