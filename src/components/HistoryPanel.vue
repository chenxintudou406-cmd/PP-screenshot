<template>
  <div class="history-panel">
    <div class="header">
      <h2>截图历史记录</h2>
      <div class="header-actions">
        <button class="action-btn danger" @click="onClearAll" v-if="items.length > 0">清空全部</button>
      </div>
    </div>

    <div class="content" v-if="groupedItems.length > 0">
      <div v-for="group in groupedItems" :key="group.label" class="date-group">
        <div class="date-label">{{ group.label }}</div>
        <div class="thumbnail-grid">
          <div
            v-for="item in group.items"
            :key="item.id"
            class="thumbnail-card"
            :class="{ active: selectedId === item.id }"
            @click="onSelect(item)"
            @contextmenu.prevent="onContextMenu($event, item)"
          >
            <div class="thumbnail-img-wrapper">
              <img v-if="thumbnails[item.id]" :src="thumbnails[item.id]" class="thumbnail-img" />
              <div v-else class="thumbnail-loading">...</div>
            </div>
            <div class="thumbnail-info">
              <span class="time">{{ formatTime(item.timestamp) }}</span>
              <span class="size">{{ item.width }}×{{ item.height }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="empty" v-else>
      <span>暂无截图记录</span>
    </div>

    <div class="preview-overlay" v-if="previewUrl" @click="previewUrl = null">
      <div class="preview-container" @click.stop>
        <img :src="previewUrl" class="preview-image" />
        <div class="preview-actions">
          <button class="action-btn" @click="onRestore">重新钉屏</button>
          <button class="action-btn" @click="onCopyPreview">复制到剪贴板</button>
          <button class="action-btn" @click="previewUrl = null">关闭</button>
        </div>
      </div>
    </div>

    <div class="context-menu" v-if="contextMenu.visible" :style="{ top: contextMenu.y + 'px', left: contextMenu.x + 'px' }">
      <div class="context-item" @click="onRestoreContext">重新钉屏</div>
      <div class="context-item danger" @click="onDeleteContext">删除</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

interface HistoryItem {
  id: string
  filePath: string
  timestamp: number
  width: number
  height: number
  fileSize: number
}

const items = ref<HistoryItem[]>([])
const thumbnails = ref<Record<string, string>>({})
const selectedId = ref('')
const previewUrl = ref<string | null>(null)
const previewItemId = ref('')

const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0,
  itemId: '',
})

const groupedItems = computed(() => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const yesterday = today - 86400000

  const groups: { label: string; items: HistoryItem[] }[] = []
  const todayItems: HistoryItem[] = []
  const yesterdayItems: HistoryItem[] = []
  const olderItems: HistoryItem[] = []

  for (const item of items.value) {
    if (item.timestamp >= today) {
      todayItems.push(item)
    } else if (item.timestamp >= yesterday) {
      yesterdayItems.push(item)
    } else {
      olderItems.push(item)
    }
  }

  if (todayItems.length > 0) groups.push({ label: '今天', items: todayItems })
  if (yesterdayItems.length > 0) groups.push({ label: '昨天', items: yesterdayItems })
  if (olderItems.length > 0) groups.push({ label: '更早', items: olderItems })

  return groups
})

function formatTime(timestamp: number): string {
  const d = new Date(timestamp)
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
}

function loadThumbnails() {
  for (const item of items.value) {
    if (!thumbnails.value[item.id]) {
      window.electronAPI.getHistoryImage(item.id)
    }
  }
}

function onSelect(item: HistoryItem) {
  selectedId.value = item.id
  previewItemId.value = item.id
  window.electronAPI.getHistoryImage(item.id)
}

function onContextMenu(e: MouseEvent, item: HistoryItem) {
  contextMenu.value = {
    visible: true,
    x: e.clientX,
    y: e.clientY,
    itemId: item.id,
  }
}

function onRestore() {
  if (previewItemId.value) {
    window.electronAPI.restoreFromHistory(previewItemId.value)
  }
}

function onRestoreContext() {
  if (contextMenu.value.itemId) {
    window.electronAPI.restoreFromHistory(contextMenu.value.itemId)
  }
  contextMenu.value.visible = false
}

function onDeleteContext() {
  if (contextMenu.value.itemId) {
    const id = contextMenu.value.itemId
    delete thumbnails.value[id]
    window.electronAPI.deleteHistoryItem(id)
  }
  contextMenu.value.visible = false
}

function onCopyPreview() {
  if (previewUrl.value) {
    window.electronAPI.copyToClipboard(previewUrl.value)
  }
}

function onClearAll() {
  thumbnails.value = {}
  window.electronAPI.clearHistory()
}

function handleClickOutside() {
  contextMenu.value.visible = false
}

onMounted(() => {
  window.electronAPI.onHistoryList((list: HistoryItem[]) => {
    items.value = list
    loadThumbnails()
  })

  window.electronAPI.onHistoryImage((id: string, dataUrl: string | null) => {
    if (dataUrl) {
      thumbnails.value[id] = dataUrl
      if (id === previewItemId.value) {
        previewUrl.value = dataUrl
      }
    }
  })

  window.electronAPI.getHistoryList()

  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.history-panel {
  width: 100%;
  height: 100vh;
  background: #1a1a1e;
  color: #e5e5e5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}

.header h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  padding: 6px 14px;
  border: none;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  color: #e5e5e5;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.action-btn.danger {
  color: #ef4444;
}

.action-btn.danger:hover {
  background: rgba(239, 68, 68, 0.15);
}

.content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}

.date-group {
  margin-bottom: 24px;
}

.date-label {
  font-size: 13px;
  color: #888;
  font-weight: 600;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.thumbnail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}

.thumbnail-card {
  background: rgba(255, 255, 255, 0.04);
  border: 2px solid transparent;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.15s;
}

.thumbnail-card:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(59, 130, 246, 0.3);
}

.thumbnail-card.active {
  border-color: #3b82f6;
}

.thumbnail-img-wrapper {
  aspect-ratio: 16 / 10;
  background: rgba(255, 255, 255, 0.03);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.thumbnail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-loading {
  color: #555;
  font-size: 14px;
}

.thumbnail-info {
  padding: 6px 8px;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #888;
}

.empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #555;
  font-size: 16px;
}

.preview-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.preview-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  max-width: 90vw;
  max-height: 90vh;
}

.preview-image {
  max-width: 100%;
  max-height: 70vh;
  border-radius: 8px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.5);
}

.preview-actions {
  display: flex;
  gap: 8px;
}

.context-menu {
  position: fixed;
  background: rgba(30, 30, 36, 0.95);
  backdrop-filter: blur(12px);
  border-radius: 8px;
  padding: 4px;
  min-width: 140px;
  z-index: 2000;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
}

.context-item {
  padding: 8px 12px;
  font-size: 13px;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.1s;
}

.context-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.context-item.danger {
  color: #ef4444;
}
</style>
