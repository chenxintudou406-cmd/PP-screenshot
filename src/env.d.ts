export {}

declare global {
  interface Window {
    electronAPI: {
      onCaptureArea: (callback: () => void) => void
      quitApp: () => void
      onPinImage: (callback: (dataUrl: string) => void) => void
      onFileDrop: (callback: (files: string[]) => void) => void
      onInitCapture: (callback: (dataUrl: string, info: { width: number; height: number; scaleFactor: number }) => void) => void
      captureComplete: (dataUrl: string) => void
      captureCancel: () => void
      onShowPin: (callback: (dataUrl: string, bounds: { targetX: number; targetY: number; width: number; height: number }) => void) => void
      copyToClipboard: (dataUrl: string) => void
      closePinWindow: () => void
      movePinWindow: (deltaX: number, deltaY: number) => void
      fileDropped: (filePaths: string[]) => void
      pinComponentReady: () => void
      captureComponentReady: () => void
      startDragOut: () => void
      getHistoryList: () => void
      onHistoryList: (callback: (items: Array<{ id: string; filePath: string; timestamp: number; width: number; height: number; fileSize: number }>) => void) => void
      getHistoryImage: (id: string) => void
      onHistoryImage: (callback: (id: string, dataUrl: string | null) => void) => void
      deleteHistoryItem: (id: string) => void
      clearHistory: () => void
      restoreFromHistory: (id: string) => void
      getPinMode: () => void
      onPinMode: (callback: (mode: 'window' | 'panel') => void) => void
      setPinMode: (mode: 'window' | 'panel') => void
      onPanelAddScreenshot: (callback: (dataUrl: string) => void) => void
      panelComponentReady: () => void
      closePinPanel: () => void
      openPreview: (imageDataUrl: string) => void
      switchMode: () => void
    }
  }
}
