import { app, ipcMain } from 'electron'
import * as fs from 'fs'
import * as path from 'path'

interface HistoryItem {
  id: string
  filePath: string
  timestamp: number
  width: number
  height: number
  fileSize: number
}

const historyDir = path.join(app.getPath('userData'), 'history')
const indexPath = path.join(app.getPath('userData'), 'history-index.json')
const maxHistoryItems = 500

function ensureHistoryDir() {
  if (!fs.existsSync(historyDir)) {
    fs.mkdirSync(historyDir, { recursive: true })
  }
}

function loadIndex(): HistoryItem[] {
  try {
    if (fs.existsSync(indexPath)) {
      const data = fs.readFileSync(indexPath, 'utf-8')
      return JSON.parse(data)
    }
  } catch {}
  return []
}

function saveIndex(items: HistoryItem[]) {
  ensureHistoryDir()
  fs.writeFileSync(indexPath, JSON.stringify(items, null, 2), 'utf-8')
}

export function saveToHistory(imageDataUrl: string): HistoryItem | null {
  ensureHistoryDir()

  const base64 = imageDataUrl.replace(/^data:image\/\w+;base64,/, '')
  const buffer = Buffer.from(base64, 'base64')

  if (buffer.length < 24) return null

  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  let width = 0
  let height = 0
  if (buffer.subarray(0, 8).equals(pngSignature)) {
    width = buffer.readUInt32BE(16)
    height = buffer.readUInt32BE(20)
  }

  const now = new Date()
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '')
  const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '')
  const id = `${dateStr}-${timeStr}`

  const dateDir = path.join(historyDir, dateStr)
  if (!fs.existsSync(dateDir)) {
    fs.mkdirSync(dateDir, { recursive: true })
  }

  const fileName = `${timeStr}.png`
  const filePath = path.join(dateDir, fileName)
  fs.writeFileSync(filePath, buffer)

  const item: HistoryItem = {
    id,
    filePath,
    timestamp: now.getTime(),
    width,
    height,
    fileSize: buffer.length,
  }

  const items = loadIndex()
  items.unshift(item)

  if (items.length > maxHistoryItems) {
    const removed = items.splice(maxHistoryItems)
    for (const r of removed) {
      try {
        if (fs.existsSync(r.filePath)) {
          fs.unlinkSync(r.filePath)
        }
      } catch {}
    }
  }

  saveIndex(items)
  return item
}

export function getHistoryList(): HistoryItem[] {
  return loadIndex()
}

export function deleteHistoryItem(id: string): boolean {
  const items = loadIndex()
  const idx = items.findIndex(item => item.id === id)
  if (idx === -1) return false

  const item = items[idx]
  try {
    if (fs.existsSync(item.filePath)) {
      fs.unlinkSync(item.filePath)
    }
  } catch {}

  items.splice(idx, 1)
  saveIndex(items)
  return true
}

export function clearHistory(): boolean {
  const items = loadIndex()
  for (const item of items) {
    try {
      if (fs.existsSync(item.filePath)) {
        fs.unlinkSync(item.filePath)
      }
    } catch {}
  }

  saveIndex([])
  return true
}

export function readHistoryImage(id: string): string | null {
  const items = loadIndex()
  const item = items.find(i => i.id === id)
  if (!item) return null

  try {
    if (!fs.existsSync(item.filePath)) return null
    const buffer = fs.readFileSync(item.filePath)
    const base64 = buffer.toString('base64')
    return `data:image/png;base64,${base64}`
  } catch {
    return null
  }
}

ipcMain.on('get-history-list', (event) => {
  event.reply('history-list', getHistoryList())
})

ipcMain.on('get-history-image', (event, id: string) => {
  const dataUrl = readHistoryImage(id)
  event.reply('history-image', id, dataUrl)
})

ipcMain.on('delete-history-item', (event, id: string) => {
  deleteHistoryItem(id)
  event.reply('history-list', getHistoryList())
})

ipcMain.on('clear-history', (event) => {
  clearHistory()
  event.reply('history-list', getHistoryList())
})

ipcMain.on('restore-from-history', (_event, id: string) => {
  const dataUrl = readHistoryImage(id)
  if (dataUrl) {
    const { createPinWindow } = require('./pin-window')
    createPinWindow(dataUrl)
  }
})
