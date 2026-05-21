import { app, ipcMain } from 'electron'
import * as fs from 'fs'
import * as path from 'path'

interface AppSettings {
  pinMode: 'window' | 'panel'
}

const settingsPath = path.join(app.getPath('userData'), 'settings.json')

const defaultSettings: AppSettings = {
  pinMode: 'window',
}

function loadSettings(): AppSettings {
  try {
    if (fs.existsSync(settingsPath)) {
      const data = fs.readFileSync(settingsPath, 'utf-8')
      return { ...defaultSettings, ...JSON.parse(data) }
    }
  } catch {}
  return { ...defaultSettings }
}

function saveSettings(settings: AppSettings) {
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2), 'utf-8')
}

export function getPinMode(): 'window' | 'panel' {
  return loadSettings().pinMode
}

export function setPinMode(mode: 'window' | 'panel') {
  const settings = loadSettings()
  settings.pinMode = mode
  saveSettings(settings)
}

ipcMain.on('get-pin-mode', (event) => {
  event.reply('pin-mode', getPinMode())
})

ipcMain.on('set-pin-mode', (_event, mode: 'window' | 'panel') => {
  setPinMode(mode)
})
