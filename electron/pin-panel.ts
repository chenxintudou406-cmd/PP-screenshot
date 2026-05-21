import { BrowserWindow, screen, ipcMain } from 'electron'

let panelWindow: BrowserWindow | null = null
let pendingPanelData: string | null = null
const panelScreenshots: string[] = []

export function createPinPanel() {
  if (panelWindow && !panelWindow.isDestroyed()) {
    panelWindow.focus()
    return
  }

  const primaryDisplay = screen.getPrimaryDisplay()
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize
  const panelWidth = Math.floor(screenWidth * 0.25)
  const panelHeight = Math.floor(screenHeight * 0.5)
  const panelY = Math.floor((screenHeight - panelHeight) / 2)

  panelWindow = new BrowserWindow({
    width: panelWidth,
    height: panelHeight,
    x: 0,
    y: panelY,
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

  panelWindow.setAlwaysOnTop(true, 'floating')

  if (process.env.VITE_DEV_SERVER_URL) {
    panelWindow.loadURL(process.env.VITE_DEV_SERVER_URL + '#/panel')
  } else {
    panelWindow.loadFile('dist/index.html', { hash: '/panel' })
  }

  panelWindow.on('closed', () => {
    panelWindow = null
    pendingPanelData = null
  })
}

export function addScreenshotToPanel(imageDataUrl: string) {
  panelScreenshots.push(imageDataUrl)
  if (panelScreenshots.length > 4) {
    panelScreenshots.shift()
  }

  if (!panelWindow || panelWindow.isDestroyed()) {
    createPinPanel()
  }

  pendingPanelData = imageDataUrl

  if (panelWindow && !panelWindow.isDestroyed()) {
    panelWindow.webContents.send('panel-add-screenshot', imageDataUrl)
    panelWindow.show()
  }
}

export function destroyPinPanel() {
  if (panelWindow && !panelWindow.isDestroyed()) {
    panelWindow.close()
    panelWindow = null
  }
  pendingPanelData = null
}

export function getPanelScreenshots(): string[] {
  return [...panelScreenshots]
}

export function clearPanelScreenshots() {
  panelScreenshots.length = 0
}

export function addScreenshotsFromSwitch(screenshots: string[]) {
  panelScreenshots.length = 0
  for (const s of screenshots) {
    panelScreenshots.push(s)
  }
}

ipcMain.on('panel-component-ready', () => {
  if (panelScreenshots.length > 0 && panelWindow && !panelWindow.isDestroyed()) {
    for (const s of panelScreenshots) {
      panelWindow.webContents.send('panel-add-screenshot', s)
    }
    panelWindow.show()
  } else if (pendingPanelData && panelWindow && !panelWindow.isDestroyed()) {
    panelWindow.webContents.send('panel-add-screenshot', pendingPanelData)
    pendingPanelData = null
    panelWindow.show()
  }
})

ipcMain.on('close-pin-panel', () => {
  destroyPinPanel()
})
