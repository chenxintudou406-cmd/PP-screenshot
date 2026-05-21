import { BrowserWindow, screen, ipcMain, nativeImage, clipboard, Notification } from 'electron'
import { saveTempImage, getDragIconPath } from './drag-out'

interface PinWindowInfo {
  window: BrowserWindow
  bounds: { x: number; y: number; width: number; height: number }
  imageDataUrl: string
}

const pinWindows: PinWindowInfo[] = []
const pendingPinDataMap = new Map<number, { dataUrl: string; bounds: { targetX: number; targetY: number; width: number; height: number } }>()
const pinTempFiles = new Map<BrowserWindow, string>()

export function createPinWindow(imageDataUrl: string) {
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize

  const imgSize = getImageSizeFromDataUrl(imageDataUrl)
  if (!imgSize) return

  const maxPinWidth = Math.floor(screenWidth * 0.3)
  const fitScale = Math.min(1, maxPinWidth / imgSize.width)
  const pinWidth = Math.round(imgSize.width * fitScale)
  const pinHeight = Math.round(imgSize.height * fitScale)

  const targetX = 20
  let targetY = Math.round((screenHeight - pinHeight) / 2)

  if (pinWindows.length > 0) {
    const lastPin = pinWindows[pinWindows.length - 1]
    targetY = lastPin.bounds.y + lastPin.bounds.height + 10
    if (targetY + pinHeight > screenHeight) {
      targetY = screenHeight - pinHeight - 10
    }
  }

  const pinWindow = new BrowserWindow({
    width: pinWidth,
    height: pinHeight,
    x: targetX,
    y: targetY,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  pinWindow.setAlwaysOnTop(true, 'floating')

  const pinInfo: PinWindowInfo = {
    window: pinWindow,
    bounds: { x: targetX, y: targetY, width: pinWidth, height: pinHeight },
    imageDataUrl,
  }
  pinWindows.push(pinInfo)

  pendingPinDataMap.set(pinWindow.webContents.id, {
    dataUrl: imageDataUrl,
    bounds: { targetX, targetY, width: pinWidth, height: pinHeight },
  })

  const tempFile = saveTempImage(imageDataUrl)
  pinTempFiles.set(pinWindow, tempFile)

  if (process.env.VITE_DEV_SERVER_URL) {
    pinWindow.loadURL(process.env.VITE_DEV_SERVER_URL + '#/pin')
  } else {
    pinWindow.loadFile('dist/index.html', { hash: '/pin' })
  }

  pinWindow.on('closed', () => {
    const idx = pinWindows.indexOf(pinInfo)
    if (idx > -1) pinWindows.splice(idx, 1)
    pinTempFiles.delete(pinWindow)
  })
}

ipcMain.on('pin-component-ready', (event) => {
  const webContentsId = event.sender.id
  const data = pendingPinDataMap.get(webContentsId)
  if (!data) return
  pendingPinDataMap.delete(webContentsId)

  const pinInfo = pinWindows.find(info => info.window.webContents.id === webContentsId)
  if (!pinInfo) return

  const win = pinInfo.window
  if (win.isDestroyed()) return

  win.webContents.send('show-pin', data.dataUrl, data.bounds)

  const targetX = data.bounds.targetX
  const targetY = data.bounds.targetY
  const startX = -data.bounds.width - 10
  const duration = 300

  win.setPosition(startX, targetY)
  win.show()

  const startTime = Date.now()

  function animate() {
    if (win.isDestroyed()) return

    const elapsed = Date.now() - startTime
    const progress = Math.min(1, elapsed / duration)
    const eased = 1 - Math.pow(1 - progress, 3)

    const currentX = Math.round(startX + (targetX - startX) * eased)
    win.setPosition(currentX, targetY)

    if (progress < 1) {
      setTimeout(animate, 16)
    }
  }

  setTimeout(animate, 50)
})

function getImageSizeFromDataUrl(dataUrl: string): { width: number; height: number } | null {
  const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '')
  const buf = Buffer.from(base64, 'base64')

  if (buf.length < 24) return null

  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  if (buf.subarray(0, 8).equals(pngSignature)) {
    const width = buf.readUInt32BE(16)
    const height = buf.readUInt32BE(20)
    return { width, height }
  }

  return null
}

ipcMain.on('copy-to-clipboard', (_event, dataUrl: string) => {
  const image = nativeImage.createFromDataURL(dataUrl)
  clipboard.writeImage(image)
  new Notification({
    title: 'Screenshot Pin Tool',
    body: '截图已复制到剪贴板',
  }).show()
})

ipcMain.on('close-pin-window', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win && !win.isDestroyed()) {
    win.close()
  }
})

ipcMain.on('file-dropped', (_event, filePaths: string[]) => {
  clipboard.writeText(filePaths.join('\n'))
  new Notification({
    title: 'Screenshot Pin Tool',
    body: `已复制 ${filePaths.length} 个文件路径到剪贴板`,
  }).show()
})

ipcMain.on('move-pin-window', (event, deltaX: number, deltaY: number) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win && !win.isDestroyed()) {
    const [x, y] = win.getPosition()
    win.setPosition(x + deltaX, y + deltaY)
  }
})

ipcMain.on('drag-out-sync', (event) => {
  event.returnValue = true

  const win = BrowserWindow.fromWebContents(event.sender)
  if (!win) return

  const tempFile = pinTempFiles.get(win)
  if (!tempFile) return

  const iconPath = getDragIconPath()

  win.setAlwaysOnTop(false)

  event.sender.startDrag({
    file: tempFile,
    icon: iconPath,
  })

  setTimeout(() => {
    if (!win.isDestroyed()) {
      win.setAlwaysOnTop(true, 'floating')
    }
  }, 1000)
})

export function getPinWindows() {
  return pinWindows
}

export function getAllPinWindowData(): string[] {
  const result: string[] = []
  for (const info of pinWindows) {
    result.push(info.imageDataUrl)
  }
  return result
}

export function closeAllPinWindows() {
  const windows = [...pinWindows]
  for (const info of windows) {
    if (!info.window.isDestroyed()) {
      info.window.close()
    }
  }
  pinWindows.length = 0
  pendingPinDataMap.clear()
}
