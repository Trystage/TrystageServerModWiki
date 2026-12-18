<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createFooterDistortion } from '../footer-distortion'
import type { FooterDistortionController } from '../footer-distortion'
import { useThemeMode } from '../theme-mode'

const WORD = 'TRYSTAGE'
const TEXTURE_W = 1600
const TEXTURE_H = 400

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const live = ref(false)
const { theme } = useThemeMode()

let controller: FooterDistortionController | null = null
let destroyed = false

function drawTexture(): HTMLCanvasElement {
  const surface = document.createElement('canvas')
  surface.width = TEXTURE_W
  surface.height = TEXTURE_H
  const ctx = surface.getContext('2d')
  if (!ctx) return surface

  const family = '"Archivo Variable", Archivo, "Helvetica Neue", Arial, sans-serif'
  ctx.font = `850 300px ${family}`
  const measured = ctx.measureText(WORD).width || 1
  const size = Math.min(300 * ((TEXTURE_W * 0.94) / measured), TEXTURE_H * 0.86)

  ctx.font = `850 ${size}px ${family}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const x = TEXTURE_W / 2
  const y = TEXTURE_H / 2 + size * 0.04

  // Solid glyphs only — the shader applies one uniform tint, so there is no
  // outline/border and the fill colour stays identical across every letter.
  ctx.fillStyle = '#ffffff'
  ctx.fillText(WORD, x, y)
  return surface
}

function parseColor(raw: string): [number, number, number] | null {
  const value = raw.trim()
  if (!value) return null
  if (value.startsWith('#')) {
    let hex = value.slice(1)
    if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('')
    const n = Number.parseInt(hex, 16)
    if (Number.isNaN(n)) return null
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const match = value.match(/rgba?\(([^)]+)\)/)
  if (match) {
    const parts = match[1].split(',').map((part) => Number.parseFloat(part))
    if (parts.length >= 3 && parts.every((part) => Number.isFinite(part))) {
      return [parts[0] / 255, parts[1] / 255, parts[2] / 255]
    }
  }
  return null
}

function readTint(): [number, number, number] {
  if (typeof window === 'undefined') return [0.6, 0.65, 0.72]
  const styles = getComputedStyle(document.documentElement)
  // A slightly stronger tone than the hairline so the distortion stays legible.
  return parseColor(styles.getPropertyValue('--line-2')) ?? [0.6, 0.65, 0.72]
}

onMounted(async () => {
  if (!root.value || !canvas.value) return
  controller = createFooterDistortion(root.value, canvas.value, {
    grid: 24,
    radius: 0.21,
    strength: 0.26,
    relaxation: 0.955,
    idle: 0,
    intro: false,
    chroma: 0,
  })
  if (!controller) return
  live.value = true

  try {
    await document.fonts.ready
    await document.fonts.load('850 300px "Archivo Variable"')
  } catch {
    // Fall back to the system font if the webfont cannot be awaited.
  }
  if (destroyed || !controller) return

  controller.setImage(drawTexture())
  controller.setTint(readTint())
})

watch(theme, () => {
  if (!controller) return
  controller.setTint(readTint())
  controller.wake()
})

onBeforeUnmount(() => {
  destroyed = true
  controller?.destroy()
  controller = null
})
</script>

<template>
  <div
    ref="root"
    class="footer-wordmark"
    :class="{ 'is-live': live }"
    role="img"
    aria-label="TRYSTAGE"
  >
    <canvas ref="canvas" class="footer-wordmark__canvas" aria-hidden="true"></canvas>
    <span class="footer-wordmark__fallback" aria-hidden="true">TRYSTAGE</span>
  </div>
</template>
