<template>
  <div
    class="pin-container"
    :class="{ 'drag-over': isDragOver, 'fade-out': isClosing }"
    @dragover.prevent="onDragOver"
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
    @mouseenter="showToolbar = true"
    @mouseleave="onMouseLeave"
    @wheel="onWheel"
  >
    <img v-if="imageUrl" :src="imageUrl" class="pin-image" :style="imageStyle" @dblclick="onDoubleClick" />

    <div class="drop-hint" v-if="isDragOver">
      <span>释放以上传文件</span>
    </div>

    <transition name="toolbar-fade">
      <div class="toolbar" v-if="showToolbar" @mousedown.stop>
        <button class="toolbar-btn drag-out-handle" draggable="true" title="拖拽到其他应用分享">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
            <polyline points="16 6 12 2 8 6"/>
            <line x1="12" y1="2" x2="12" y2="15"/>
          </svg>
        </button>
        <button class="toolbar-btn" @click="onCopy" title="复制到剪贴板">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
        </button>
        <button class="toolbar-btn" @click="zoomIn" title="放大">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </button>
        <button class="toolbar-btn" @click="zoomOut" title="缩小">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </button>
        <span class="zoom-label">{{ Math.round(scale * 100) }}%</span>
        <div class="toolbar-divider"></div>
        <input
          type="range"
          class="opacity-slider"
          min="30"
          max="100"
          :value="opacity"
          @input="onOpacityChange"
          title="透明度"
        />
        <div class="toolbar-divider"></div>
        <button class="toolbar-btn close-btn" @click="onClose" title="关闭">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const imageUrl = ref('')
const targetBounds = ref({ targetX: 0, targetY: 0, width: 0, height: 0 })
const showToolbar = ref(false)
const isDragOver = ref(false)
const isClosing = ref(false)
const opacity = ref(95)
const scale = ref(1)
let hideToolbarTimer: ReturnType<typeof setTimeout> | null = null

const imageStyle = computed(() => ({
  transform: `scale(${scale.value})`,
  transformOrigin: 'center center',
}))

function onMouseLeave() {
  hideToolbarTimer = setTimeout(() => {
    showToolbar.value = false
  }, 1000)
}

function onWheel(e: WheelEvent) {
  e.preventDefault()
  const delta = e.deltaY > 0 ? -0.1 : 0.1
  const newScale = Math.max(0.25, Math.min(4, scale.value + delta))
  scale.value = Math.round(newScale * 100) / 100
}

function zoomIn() {
  scale.value = Math.min(4, Math.round((scale.value + 0.25) * 100) / 100)
}

function zoomOut() {
  scale.value = Math.max(0.25, Math.round((scale.value - 0.25) * 100) / 100)
}

function onOpacityChange(e: Event) {
  const target = e.target as HTMLInputElement
  opacity.value = parseInt(target.value)
  document.body.style.opacity = String(opacity.value / 100)
}

function onDoubleClick() {
  if (imageUrl.value) {
    window.electronAPI.openPreview(imageUrl.value)
  }
}

function onCopy() {
  window.electronAPI.copyToClipboard(imageUrl.value)
}

function onClose() {
  isClosing.value = true
  setTimeout(() => {
    window.electronAPI.closePinWindow()
  }, 200)
}

function onDragOver(e: DragEvent) {
  if (e.dataTransfer?.types.includes('Files')) {
    isDragOver.value = true
  }
}

function onDragLeave() {
  isDragOver.value = false
}

function onDrop(e: DragEvent) {
  isDragOver.value = false
  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return

  const filePaths: string[] = []
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    if (file.path) {
      filePaths.push(file.path)
    }
  }

  if (filePaths.length > 0) {
    window.electronAPI.fileDropped(filePaths)
  }
}

onMounted(() => {
  window.electronAPI.onShowPin((dataUrl: string, bounds: { targetX: number; targetY: number; width: number; height: number }) => {
    imageUrl.value = dataUrl
    targetBounds.value = bounds
  })

  document.body.style.opacity = String(opacity.value / 100)

  window.electronAPI.pinComponentReady()
})

onUnmounted(() => {
  if (hideToolbarTimer) {
    clearTimeout(hideToolbarTimer)
  }
})
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  background: transparent !important;
  overflow: hidden;
}

.pin-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border-radius: 8px;
  overflow: hidden;
  transition: opacity 0.2s ease-out;
  -webkit-app-region: drag;
}

.pin-container.drag-over {
  border: 3px solid #3b82f6;
  background: rgba(59, 130, 246, 0.08);
}

.pin-container.fade-out {
  opacity: 0 !important;
}

.pin-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  pointer-events: auto;
  transition: transform 0.15s ease-out;
  border-radius: 6px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  -webkit-app-region: drag;
}

.drop-hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
  font-size: 16px;
  font-weight: 600;
  z-index: 100;
  pointer-events: none;
  border-radius: 6px;
}

.toolbar {
  position: absolute;
  top: 6px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(30, 30, 36, 0.92);
  backdrop-filter: blur(12px);
  padding: 4px 8px;
  border-radius: 8px;
  z-index: 50;
  -webkit-app-region: no-drag;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.toolbar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: #e5e5e5;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.15s;
}

.toolbar-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.drag-out-handle {
  cursor: grab;
}

.drag-out-handle:hover {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.close-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.zoom-label {
  color: #aaa;
  font-size: 11px;
  min-width: 36px;
  text-align: center;
  font-family: monospace;
}

.toolbar-divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.15);
  margin: 0 2px;
}

.opacity-slider {
  width: 60px;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.opacity-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #e5e5e5;
  cursor: pointer;
}

.toolbar-fade-enter-active,
.toolbar-fade-leave-active {
  transition: opacity 0.2s ease;
}

.toolbar-fade-enter-from,
.toolbar-fade-leave-to {
  opacity: 0;
}
</style>
