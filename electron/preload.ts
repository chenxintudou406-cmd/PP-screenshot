import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  onCaptureArea: (callback: () => void) => {
    ipcRenderer.on('capture-area', () => callback())
  },
  quitApp: () => {
    ipcRenderer.send('quit-app')
  },
  onPinImage: (callback: (dataUrl: string) => void) => {
    ipcRenderer.on('pin-image', (_event, dataUrl: string) => callback(dataUrl))
  },
  onFileDrop: (callback: (files: string[]) => void) => {
    ipcRenderer.on('file-drop', (_event, files: string[]) => callback(files))
  },
  onInitCapture: (callback: (dataUrl: string, info: { width: number; height: number; scaleFactor: number }) => void) => {
    ipcRenderer.on('init-capture', (_event, dataUrl: string, info: any) => callback(dataUrl, info))
  },
  captureComplete: (dataUrl: string) => {
    ipcRenderer.send('capture-complete', dataUrl)
  },
  captureCancel: () => {
    ipcRenderer.send('capture-cancel')
  },
  onShowPin: (callback: (dataUrl: string, bounds: { targetX: number; targetY: number; width: number; height: number }) => void) => {
    ipcRenderer.on('show-pin', (_event, dataUrl: string, bounds: any) => callback(dataUrl, bounds))
  },
  copyToClipboard: (dataUrl: string) => {
    ipcRenderer.send('copy-to-clipboard', dataUrl)
  },
  closePinWindow: () => {
    ipcRenderer.send('close-pin-window')
  },
  movePinWindow: (deltaX: number, deltaY: number) => {
    ipcRenderer.send('move-pin-window', deltaX, deltaY)
  },
  fileDropped: (filePaths: string[]) => {
    ipcRenderer.send('file-dropped', filePaths)
  },
  pinComponentReady: () => {
    ipcRenderer.send('pin-component-ready')
  },
  captureComponentReady: () => {
    ipcRenderer.send('capture-component-ready')
  },
  startDragOut: () => {
    ipcRenderer.send('drag-out-start')
  },
  getHistoryList: () => {
    ipcRenderer.send('get-history-list')
  },
  onHistoryList: (callback: (items: any[]) => void) => {
    ipcRenderer.on('history-list', (_event, items: any[]) => callback(items))
  },
  getHistoryImage: (id: string) => {
    ipcRenderer.send('get-history-image', id)
  },
  onHistoryImage: (callback: (id: string, dataUrl: string | null) => void) => {
    ipcRenderer.on('history-image', (_event, id: string, dataUrl: string | null) => callback(id, dataUrl))
  },
  deleteHistoryItem: (id: string) => {
    ipcRenderer.send('delete-history-item', id)
  },
  clearHistory: () => {
    ipcRenderer.send('clear-history')
  },
  restoreFromHistory: (id: string) => {
    ipcRenderer.send('restore-from-history', id)
  },
  getPinMode: () => {
    ipcRenderer.send('get-pin-mode')
  },
  onPinMode: (callback: (mode: 'window' | 'panel') => void) => {
    ipcRenderer.on('pin-mode', (_event, mode: 'window' | 'panel') => callback(mode))
  },
  setPinMode: (mode: 'window' | 'panel') => {
    ipcRenderer.send('set-pin-mode', mode)
  },
  onPanelAddScreenshot: (callback: (dataUrl: string) => void) => {
    ipcRenderer.on('panel-add-screenshot', (_event, dataUrl: string) => callback(dataUrl))
  },
  panelComponentReady: () => {
    ipcRenderer.send('panel-component-ready')
  },
  closePinPanel: () => {
    ipcRenderer.send('close-pin-panel')
  },
  openPreview: (imageDataUrl: string) => {
    ipcRenderer.send('open-preview', imageDataUrl)
  },
  switchMode: () => {
    ipcRenderer.send('switch-mode')
  },
})

document.addEventListener('dragstart', (e: Event) => {
  const target = e.target as HTMLElement
  if (target && target.classList.contains('drag-out-handle')) {
    e.preventDefault()
    e.stopPropagation()
    ipcRenderer.sendSync('drag-out-sync')
  }
}, true)
