<template>
  <div
    class="capture-overlay"
    @mousedown="onMouseDown"
    @mousemove="onMouseMove"
    @mouseup="onMouseUp"
    tabindex="0"
    ref="overlayRef"
  >
    <img v-if="screenshotUrl" :src="screenshotUrl" class="screenshot-bg" />
    <div class="dim-overlay"></div>

    <div
      v-if="selecting || selected"
      class="selection-rect"
      :style="selectionStyle"
    >
      <img
        v-if="screenshotUrl"
        :src="screenshotUrl"
        class="selection-image"
        :style="selectionImageStyle"
      />
    </div>

    <div v-if="selecting" class="size-info" :style="sizeInfoStyle">
      {{ selectionWidth }} × {{ selectionHeight }}
    </div>

    <div class="crosshair-h" v-if="!selecting && !selected" :style="{ top: mouseY + 'px' }"></div>
    <div class="crosshair-v" v-if="!selecting && !selected" :style="{ left: mouseX + 'px' }"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const overlayRef = ref<HTMLDivElement>()
const screenshotUrl = ref('')
const screenInfo = ref({ width: 0, height: 0, scaleFactor: 1 })

const selecting = ref(false)
const selected = ref(false)
const startX = ref(0)
const startY = ref(0)
const endX = ref(0)
const endY = ref(0)
const mouseY = ref(0)
const mouseX = ref(0)

const selectionRect = computed(() => {
  const x = Math.min(startX.value, endX.value)
  const y = Math.min(startY.value, endY.value)
  const w = Math.abs(endX.value - startX.value)
  const h = Math.abs(endY.value - startY.value)
  return { x, y, w, h }
})

const selectionWidth = computed(() => selectionRect.value.w)
const selectionHeight = computed(() => selectionRect.value.h)

const selectionStyle = computed(() => ({
  left: selectionRect.value.x + 'px',
  top: selectionRect.value.y + 'px',
  width: selectionRect.value.w + 'px',
  height: selectionRect.value.h + 'px',
}))

const selectionImageStyle = computed(() => ({
  width: screenInfo.value.width + 'px',
  height: screenInfo.value.height + 'px',
  marginLeft: -selectionRect.value.x + 'px',
  marginTop: -selectionRect.value.y + 'px',
}))

const sizeInfoStyle = computed(() => ({
  left: selectionRect.value.x + selectionRect.value.w + 8 + 'px',
  top: selectionRect.value.y + selectionRect.value.h + 8 + 'px',
}))

function onMouseDown(e: MouseEvent) {
  if (e.button !== 0) return
  selecting.value = true
  selected.value = false
  startX.value = e.clientX
  startY.value = e.clientY
  endX.value = e.clientX
  endY.value = e.clientY
}

function onMouseMove(e: MouseEvent) {
  mouseX.value = e.clientX
  mouseY.value = e.clientY
  if (selecting.value) {
    endX.value = e.clientX
    endY.value = e.clientY
  }
}

function onMouseUp(e: MouseEvent) {
  if (!selecting.value) return
  selecting.value = false
  selected.value = true
  endX.value = e.clientX
  endY.value = e.clientY

  const w = Math.abs(endX.value - startX.value)
  const h = Math.abs(endY.value - startY.value)

  if (w < 10 || h < 10) {
    onCancel()
    return
  }

  cropAndSend()
}

async function cropAndSend() {
  const { x, y, w, h } = selectionRect.value
  const sf = screenInfo.value.scaleFactor

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * sf)
  canvas.height = Math.round(h * sf)
  const ctx = canvas.getContext('2d')!

  const img = new Image()
  img.src = screenshotUrl.value
  await new Promise<void>((resolve) => {
    img.onload = () => resolve()
  })

  ctx.drawImage(
    img,
    x * sf,
    y * sf,
    w * sf,
    h * sf,
    0,
    0,
    canvas.width,
    canvas.height
  )

  const dataUrl = canvas.toDataURL('image/png')
  window.electronAPI.captureComplete(dataUrl)
}

function onCancel() {
  window.electronAPI.captureCancel()
}

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    e.stopPropagation()
    onCancel()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeyDown, true)

  window.electronAPI.onInitCapture((dataUrl: string, info: { width: number; height: number; scaleFactor: number }) => {
    screenshotUrl.value = dataUrl
    screenInfo.value = info
  })

  window.electronAPI.captureComponentReady()

  overlayRef.value?.focus()
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeyDown, true)
})
</script>

<style scoped>
.capture-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  cursor: crosshair;
  overflow: hidden;
  user-select: none;
}

.screenshot-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.dim-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  pointer-events: none;
}

.selection-rect {
  position: absolute;
  overflow: hidden;
  border: 2px solid #3b82f6;
  z-index: 10;
}

.selection-image {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}

.size-info {
  position: absolute;
  background: rgba(0, 0, 0, 0.75);
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-family: monospace;
  z-index: 20;
  pointer-events: none;
}

.crosshair-h {
  position: absolute;
  left: 0;
  width: 100%;
  height: 1px;
  background: rgba(59, 130, 246, 0.5);
  pointer-events: none;
  z-index: 5;
}

.crosshair-v {
  position: absolute;
  top: 0;
  height: 100%;
  width: 1px;
  background: rgba(59, 130, 246, 0.5);
  pointer-events: none;
  z-index: 5;
}
</style>
