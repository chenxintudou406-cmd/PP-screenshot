import { app, Menu, Tray, nativeImage, globalShortcut, ipcMain } from 'electron'
import { startCapture, cancelCapture } from './capture'
import { createHistoryWindow } from './history-window'
import { getPinMode, setPinMode } from './settings'
import { createPinPanel, destroyPinPanel, getPanelScreenshots, clearPanelScreenshots, addScreenshotsFromSwitch } from './pin-panel'
import { getAllPinWindowData, closeAllPinWindows, createPinWindow } from './pin-window'

let tray: Tray | null = null

const trayIconDataURL = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAB7SURBVHgBxZDRDYAgDERxBEdxFEdxFEdxFEdwBHcwyyY0Jmny50t/A4H3mJkz0zTLfWPMq3e9DxKCI8kxlERpDZIkKbGqQEmS1GadkiRNktRvbyRJqkHmWZIk1cAySZIk1cAySZIk1cD8DJrQCe6u+yDhAAAAAElFTkSuQmCC'

function buildContextMenu() {
  return Menu.buildFromTemplate([
    {
      label: '截图钉屏    Ctrl+Shift+A',
      click: () => {
        startCapture()
      },
    },
    {
      label: '历史记录    Ctrl+Shift+H',
      click: () => {
        createHistoryWindow()
      },
    },
    { type: 'separator' },
    {
      label: '面板模式',
      type: 'checkbox',
      checked: getPinMode() === 'panel',
      click: (menuItem) => {
        if (menuItem.checked) {
          switchToPanelMode()
        } else {
          switchToWindowMode()
        }
        rebuildMenu()
      },
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        globalShortcut.unregisterAll()
        app.quit()
      },
    },
  ])
}

function rebuildMenu() {
  if (tray && !tray.isDestroyed()) {
    tray.setContextMenu(buildContextMenu())
  }
}

export function createTray() {
  const icon = nativeImage.createFromDataURL(trayIconDataURL)
  tray = new Tray(icon)
  tray.setToolTip('Screenshot Pin Tool')
  tray.setContextMenu(buildContextMenu())

  tray.on('mouse-down', () => {
    rebuildMenu()
  })

  registerShortcuts()
}

function registerShortcuts() {
  globalShortcut.register('CommandOrControl+Shift+A', () => {
    startCapture()
  })

  globalShortcut.register('Escape', () => {
    cancelCapture()
  })

  globalShortcut.register('CommandOrControl+Shift+H', () => {
    createHistoryWindow()
  })

  globalShortcut.register('CommandOrControl+Shift+P', () => {
    const currentMode = getPinMode()
    if (currentMode === 'panel') {
      switchToWindowMode()
    } else {
      switchToPanelMode()
    }
    rebuildMenu()
  })
}

export function destroyTray() {
  globalShortcut.unregisterAll()
  if (tray) {
    tray.destroy()
    tray = null
  }
}

function switchToPanelMode() {
  setPinMode('panel')
  const screenshots = getAllPinWindowData()
  closeAllPinWindows()
  if (screenshots.length > 0) {
    addScreenshotsFromSwitch(screenshots)
  }
  createPinPanel()
}

function switchToWindowMode() {
  setPinMode('window')
  const screenshots = getPanelScreenshots()
  clearPanelScreenshots()
  destroyPinPanel()
  for (const dataUrl of screenshots) {
    createPinWindow(dataUrl)
  }
}

ipcMain.on('switch-mode', () => {
  const currentMode = getPinMode()
  if (currentMode === 'panel') {
    switchToWindowMode()
  } else {
    switchToPanelMode()
  }
  rebuildMenu()
})
