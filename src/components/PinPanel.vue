<template>
  <div class="pin-panel" @wheel="onWheel">
    <div class="panel-header">
      <span class="panel-title">截图面板</span>
      <button class="panel-close" @click="onClose">×</button>
    </div>

    <div class="slider-container" ref="sliderRef">
      <div class="slider-track" :style="trackStyle">
        <div
          v-for="(shot, index) in screenshots"
          :key="index"
          class="slide-item"
          :class="{ active: activeIndex === index }"
          :style="{ height: slideHeight + 'px' }"
          @click="activeIndex = index"
          @dblclick="onDoubleClick(shot)"
        >
          <img :src="shot" class="slide-img" draggable="true" />
        </div>
      </div>
      <div class="edge-fade-top"></div>
      <div class="edge-fade-bottom"></div>
    </div>

    <div class="indicator-bar" v-if="screenshots.length > 1">
      <div
        v-for="(_, index) in screenshots"
        :key="index"
        class="indicator-dot"
        :class="{ active: activeIndex === index }"
        @click="slideTo(index)"
      ></div>
    </div>

    <div class="panel-footer">
      <button class="footer-btn" @click="onCopy" title="复制到剪贴板">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>
      </button>
      <button class="footer-btn" @click="onDeleteActive" title="删除当前" v-if="screenshots.length > 0">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
        </svg>
      </button>
      <button class="footer-btn mode-btn" @click="onToggleMode" title="切换为平铺模式">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7" rx="1"/>
          <rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/>
          <rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
      </button>
      <input
        type="range"
        class="opacity-slider"
        min="30"
        max="100"
        :value="opacity"
        @input="onOpacityChange"
        title="透明度"
      />
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'

const screenshots = ref<string[]>([])
const activeIndex = ref(0)
const opacity = ref(95)
const sliderRef = ref<HTMLDivElement>()
const slideHeight = ref(300)
let animating = false
let wheelLock = false

const trackStyle = computed(() => ({
  transform: `translateY(${-activeIndex.value * slideHeight.value}px)`,
  transition: animating ? 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
}))

function slideTo(index: number) {
  if (index < 0 || index >= screenshots.value.length) return
  if (index === activeIndex.value) return
  animating = true
  activeIndex.value = index
  setTimeout(() => {
    animating = false
  }, 470)
}

function onWheel(e: WheelEvent) {
  e.preventDefault()
  if (wheelLock) return

  const delta = e.deltaY
  if (Math.abs(delta) < 15) return

  wheelLock = true

  if (delta > 0 && activeIndex.value < screenshots.value.length - 1) {
    slideTo(activeIndex.value + 1)
  } else if (delta < 0 && activeIndex.value > 0) {
    slideTo(activeIndex.value - 1)
  }

  setTimeout(() => {
    wheelLock = false
  }, 500)
}

function onDoubleClick(shot: string) {
  window.electronAPI.openPreview(shot)
}

function onClose() {
  window.electronAPI.closePinPanel()
}

function onCopy() {
  if (screenshots.value.length > 0 && screenshots.value[activeIndex.value]) {
    window.electronAPI.copyToClipboard(screenshots.value[activeIndex.value])
  }
}

function onDeleteActive() {
  if (screenshots.value.length === 0) return
  screenshots.value.splice(activeIndex.value, 1)
  if (activeIndex.value >= screenshots.value.length) {
    activeIndex.value = Math.max(0, screenshots.value.length - 1)
  }
}

function onToggleMode() {
  window.electronAPI.switchMode()
}

function onOpacityChange(e: Event) {
  const target = e.target as HTMLInputElement
  opacity.value = parseInt(target.value)
  document.body.style.opacity = String(opacity.value / 100)
}

function updateSlideHeight() {
  if (sliderRef.value) {
    slideHeight.value = sliderRef.value.clientHeight
  }
}

onMounted(() => {
  window.electronAPI.onPanelAddScreenshot((dataUrl: string) => {
    screenshots.value.push(dataUrl)
    if (screenshots.value.length > 4) {
      screenshots.value.shift()
    }
    activeIndex.value = screenshots.value.length - 1
    animating = true
    nextTick(() => {
      updateSlideHeight()
      setTimeout(() => {
        animating = false
      }, 470)
    })
  })

  document.body.style.opacity = String(opacity.value / 100)

  nextTick(() => {
    updateSlideHeight()
  })

  window.electronAPI.panelComponentReady()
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
}

.pin-panel {
  width: 100%;
  height: 100vh;
  background: rgba(26, 26, 30, 0.75);
  backdrop-filter: blur(24px) saturate(180%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  display: flex;
  flex-direction: column;
  color: #e5e5e5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  overflow: hidden;
  user-select: none;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
  -webkit-app-region: drag;
}

.panel-title {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 0.5px;
}

.panel-close {
  -webkit-app-region: no-drag;
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.4);
  font-size: 16px;
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.panel-close:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.slider-container {
  flex: 1;
  overflow: hidden;
  position: relative;
}

.edge-fade-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 30px;
  background: linear-gradient(to bottom, rgba(26, 26, 30, 0.9), transparent);
  pointer-events: none;
  z-index: 10;
}

.edge-fade-bottom {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 30px;
  background: linear-gradient(to top, rgba(26, 26, 30, 0.9), transparent);
  pointer-events: none;
  z-index: 10;
}

.slider-track {
  will-change: transform;
}

.slide-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 10px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: background 0.3s ease;
}

.slide-item.active {
  background: rgba(59, 130, 246, 0.08);
}

.slide-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  background: #3b82f6;
  border-radius: 0 2px 2px 0;
  box-shadow: 0 0 8px rgba(59, 130, 246, 0.4);
}

.slide-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;
  pointer-events: auto;
  -webkit-app-region: no-drag;
}

.slide-item:hover .slide-img {
  transform: scale(1.03);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5);
}

.indicator-bar {
  display: flex;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.02);
  border-top: 1px solid rgba(255, 255, 255, 0.04);
}

.indicator-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.indicator-dot.active {
  background: rgba(59, 130, 246, 0.7);
  transform: scale(1.5);
  box-shadow: 0 0 6px rgba(59, 130, 246, 0.3);
}

.indicator-dot:hover {
  background: rgba(255, 255, 255, 0.2);
}

.panel-footer {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.footer-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.footer-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #e5e5e5;
}

.mode-btn:hover {
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
}

.opacity-slider {
  flex: 1;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
}

.opacity-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #e5e5e5;
  cursor: pointer;
}

</style>
