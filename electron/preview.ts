import { BrowserWindow, screen, ipcMain } from 'electron'

let previewWindow: BrowserWindow | null = null

export function createPreviewWindow(imageDataUrl: string) {
  if (previewWindow && !previewWindow.isDestroyed()) {
    previewWindow.close()
    previewWindow = null
  }

  const primaryDisplay = screen.getPrimaryDisplay()
  const { width: screenWidth, height: screenHeight } = primaryDisplay.bounds

  previewWindow = new BrowserWindow({
    width: screenWidth,
    height: screenHeight,
    x: 0,
    y: 0,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    focusable: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  previewWindow.setAlwaysOnTop(true, 'screen-saver')
  previewWindow.setVisibleOnAllWorkspaces(true)
  previewWindow.setFullScreenable(false)

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { background: transparent; overflow: hidden; width: 100vw; height: 100vh; }
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.8);
    backdrop-filter: blur(12px);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    animation: fadeIn 0.3s ease-out;
  }
  .img-container {
    max-width: 90vw;
    max-height: 90vh;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: default;
  }
  img {
    max-width: 90vw;
    max-height: 85vh;
    object-fit: contain;
    border-radius: 12px;
    box-shadow: 0 12px 48px rgba(0, 0, 0, 0.6);
    animation: zoomIn 0.35s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .close-hint {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    color: rgba(255, 255, 255, 0.4);
    font-size: 13px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes zoomIn { from { opacity: 0; transform: scale(0.85); } to { opacity: 1; transform: scale(1); } }
</style>
</head>
<body>
  <div class="overlay" onclick="window.close()">
    <div class="img-container">
      <img src="${imageDataUrl}" onclick="event.stopPropagation()" />
    </div>
    <div class="close-hint">点击空白处关闭 / ESC</div>
  </div>
  <script>
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.close(); });
  </script>
</body>
</html>`

  previewWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)

  previewWindow.on('closed', () => {
    previewWindow = null
  })
}

ipcMain.on('open-preview', (_event, imageDataUrl: string) => {
  createPreviewWindow(imageDataUrl)
})
