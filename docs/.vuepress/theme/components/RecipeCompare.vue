<script setup lang="ts">
import { computed } from 'vue'
import { resolveImagePath } from '../utils'

const props = withDefaults(
  defineProps<{
    before?: string
    after?: string
    beforeLabel?: string
    afterLabel?: string
    alt?: string
  }>(),
  {
    beforeLabel: '原配方',
    afterLabel: '新配方',
    alt: '合成配方图示',
  },
)

const isPair = computed(() => Boolean(props.before && props.after))
const beforeSrc = computed(() => resolveImagePath(props.before ?? ''))
const afterSrc = computed(() => resolveImagePath(props.after ?? ''))
</script>

<template>
  <figure class="recipe-compare" :class="{ 'recipe-compare--single': !isPair }">
    <div v-if="props.before" class="recipe-compare__tile">
      <p class="recipe-compare__label">{{ props.beforeLabel }}</p>
      <div class="recipe-compare__plate">
        <img
          :src="beforeSrc"
          :alt="`${props.alt} — ${props.beforeLabel}`"
          class="zoomable"
          loading="lazy"
        />
      </div>
    </div>

    <div v-if="isPair" class="recipe-compare__arrow" aria-hidden="true">→</div>

    <div v-if="props.after" class="recipe-compare__tile">
      <p class="recipe-compare__label">{{ props.afterLabel }}</p>
      <div class="recipe-compare__plate">
        <img
          :src="afterSrc"
          :alt="`${props.alt} — ${props.afterLabel}`"
          class="zoomable"
          loading="lazy"
        />
      </div>
    </div>
  </figure>
</template>
