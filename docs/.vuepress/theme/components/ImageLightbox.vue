<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ClientOnly } from 'vuepress/client'

const active = ref(false)
const src = ref('')
const alt = ref('')

function onClick(event: MouseEvent): void {
  const target = event.target
  if (!(target instanceof Element)) return
  const img = target.closest('img.zoomable') as HTMLImageElement | null
  if (!img) return
  if (img.closest('a')) return

  src.value = img.currentSrc || img.src
  alt.value = img.alt
  active.value = true
}

function close(): void {
  active.value = false
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('click', onClick)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onClick)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition name="overlay">
      <div v-if="active" class="lightbox" role="dialog" aria-modal="true" aria-label="图片预览" @click.self="close">
        <button type="button" class="lightbox__close icon-button" aria-label="关闭预览" @click="close">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="m4 4 12 12M16 4 4 16" stroke-linecap="square" />
          </svg>
        </button>
        <figure class="lightbox__figure">
          <img :src="src" :alt="alt" class="lightbox__img" />
          <figcaption v-if="alt" class="lightbox__caption">{{ alt }}</figcaption>
        </figure>
      </div>
    </Transition>
    </Teleport>
  </ClientOnly>
</template>
