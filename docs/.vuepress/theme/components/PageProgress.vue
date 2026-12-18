<script setup lang="ts">
import { onMounted } from 'vue'
import { pageTransition, startDirectVisit } from '../page-transition'

onMounted(() => {
  // Direct visits: the page template has painted the boot sheet since the
  // first frame; preload, wait 500 ms, then let it fade out (no fade-in).
  startDirectVisit()
})
</script>

<template>
  <div
    class="page-progress"
    :class="{ 'is-active': pageTransition.active, 'is-blurred': pageTransition.blurred }"
    aria-hidden="true"
  >
    <span class="page-progress__fill" :style="{ width: `${pageTransition.progress}%` }"></span>
  </div>
</template>
