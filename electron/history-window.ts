import { BrowserWindow, ipcMain } from 'electron'

let historyWindow: BrowserWindow | null = null

export function createHistoryWindow() {
  if (historyWindow && !historyWindow.isDestroyed()) {
    historyWindow.focus()
    return
  }

  historyWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: '截图历史记录',
    frame: true,
    transparent: false,
    alwaysOnTop: false,
    skipTaskbar: false,
    resizable: true,
    hasShadow: true,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    historyWindow.loadURL(process.env.VITE_DEV_SERVER_URL + '#/history')
  } else {
    historyWindow.loadFile('dist/index.html', { hash: '/history' })
  }

  historyWindow.on('closed', () => {
    historyWindow = null
  })
}
