import { BrowserWindow, desktopCapturer, screen, ipcMain } from 'electron'
import { createPinWindow } from './pin-window'
import { showCaptureHint } from './hint'
import { saveToHistory } from './history'
import { getPinMode } from './settings'
import { addScreenshotToPanel } from './pin-panel'

let captureWindow: BrowserWindow | null = null
let pendingCaptureData: { dataUrl: string; info: { width: number; height: number; scaleFactor: number } } | null = null

export async function startCapture() {
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.bounds
  const dpiScale = primaryDisplay.scaleFactor

  showCaptureHint()

  const sources = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: {
      width: Math.round(width * dpiScale),
      height: Math.round(height * dpiScale),
    },
  })

  const primarySource = sources[0]
  if (!primarySource) return

  const screenshotDataUrl = primarySource.thumbnail.toDataURL()

  if (captureWindow && !captureWindow.isDestroyed()) {
    captureWindow.close()
    captureWindow = null
  }

  pendingCaptureData = {
    dataUrl: screenshotDataUrl,
    info: { width, height, scaleFactor: dpiScale },
  }

  captureWindow = new BrowserWindow({
    width: width,
    height: height,
    x: primaryDisplay.bounds.x,
    y: primaryDisplay.bounds.y,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    focusable: true,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  captureWindow.setAlwaysOnTop(true, 'screen-saver')
  captureWindow.setVisibleOnAllWorkspaces(true)
  captureWindow.setFullScreenable(false)
  captureWindow.setIgnoreMouseEvents(false)

  if (process.env.VITE_DEV_SERVER_URL) {
    captureWindow.loadURL(process.env.VITE_DEV_SERVER_URL + '#/capture')
  } else {
    captureWindow.loadFile('dist/index.html', { hash: '/capture' })
  }

  captureWindow.on('closed', () => {
    captureWindow = null
    pendingCaptureData = null
  })
}

ipcMain.on('capture-component-ready', () => {
  if (!pendingCaptureData || !captureWindow || captureWindow.isDestroyed()) return

  captureWindow.webContents.send('init-capture', pendingCaptureData.dataUrl, pendingCaptureData.info)
  pendingCaptureData = null

  captureWindow.focus()
  captureWindow.webContents.focus()
})

ipcMain.on('capture-complete', (_event, dataUrl: string) => {
  if (captureWindow && !captureWindow.isDestroyed()) {
    captureWindow.close()
    captureWindow = null
  }
  pendingCaptureData = null
  saveToHistory(dataUrl)
  const mode = getPinMode()
  if (mode === 'panel') {
    addScreenshotToPanel(dataUrl)
  } else {
    createPinWindow(dataUrl)
  }
})

ipcMain.on('capture-cancel', () => {
  if (captureWindow && !captureWindow.isDestroyed()) {
    captureWindow.close()
    captureWindow = null
  }
  pendingCaptureData = null
})

export function cancelCapture() {
  if (captureWindow && !captureWindow.isDestroyed()) {
    captureWindow.close()
    captureWindow = null
  }
  pendingCaptureData = null
}
