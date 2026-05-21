import { app, nativeImage, Notification } from 'electron'
import * as fs from 'fs'
import * as path from 'path'

const tempDir = path.join(app.getPath('temp'), 'screenshot-pin-tool')
let dragIconPath: string | null = null

function ensureTempDir() {
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true })
  }
}

export function saveTempImage(dataUrl: string): string {
  ensureTempDir()

  const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '')
  const buffer = Buffer.from(base64, 'base64')

  const timestamp = Date.now()
  const fileName = `screenshot-${timestamp}.png`
  const filePath = path.join(tempDir, fileName)

  fs.writeFileSync(filePath, buffer)

  return filePath
}

export function getDragIconPath(): string {
  if (dragIconPath && fs.existsSync(dragIconPath)) {
    return dragIconPath
  }

  ensureTempDir()

  const size = 32
  const canvas = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4
      const cx = x - size / 2
      const cy = y - size / 2
      const dist = Math.sqrt(cx * cx + cy * cy)
      if (dist < size / 2 - 2) {
        canvas[idx] = 59
        canvas[idx + 1] = 130
        canvas[idx + 2] = 246
        canvas[idx + 3] = 220
      }
    }
  }

  const img = nativeImage.createFromBuffer(canvas, { width: size, height: size, scaleFactor: 1.0 })
  dragIconPath = path.join(tempDir, 'drag-icon.png')
  fs.writeFileSync(dragIconPath, img.toPNG())

  return dragIconPath
}

export function showDragNotification() {
  new Notification({
    title: 'Screenshot Pin Tool',
    body: '截图已发送到目标应用',
  }).show()
}

export function cleanupTempFiles() {
  try {
    if (fs.existsSync(tempDir)) {
      const files = fs.readdirSync(tempDir)
      const now = Date.now()
      for (const file of files) {
        if (file.startsWith('screenshot-')) {
          const filePath = path.join(tempDir, file)
          const stat = fs.statSync(filePath)
          if (now - stat.mtimeMs > 3600000) {
            fs.unlinkSync(filePath)
          }
        }
      }
    }
  } catch {}
}
