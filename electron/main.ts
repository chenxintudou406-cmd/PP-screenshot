import { app, BrowserWindow, ipcMain } from 'electron'
import { createTray, destroyTray } from './tray'
import './history'
import './settings'
import './pin-panel'
import './preview'

app.commandLine.appendSwitch('disable-gpu-cache')
app.commandLine.appendSwitch('no-sandbox')

let mainWindow: BrowserWindow | null = null

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,
    skipTaskbar: true,
    webPreferences: {
      preload: `${__dirname}/preload.js`,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile('dist/index.html')
  }

  mainWindow.hide()
}

app.whenReady().then(() => {
  createMainWindow()
  createTray()
})

app.on('window-all-closed', () => {
})

app.on('before-quit', () => {
  destroyTray()
})

ipcMain.on('quit-app', () => {
  app.quit()
})
