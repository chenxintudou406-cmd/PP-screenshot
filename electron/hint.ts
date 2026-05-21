import { BrowserWindow, screen } from 'electron'

let hintWindow: BrowserWindow | null = null

export function showCaptureHint() {
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width: screenWidth } = primaryDisplay.bounds

  if (hintWindow && !hintWindow.isDestroyed()) {
    hintWindow.close()
    hintWindow = null
  }

  hintWindow = new BrowserWindow({
    width: 200,
    height: 44,
    x: screenWidth - 220,
    y: 20,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    focusable: false,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  hintWindow.setAlwaysOnTop(true, 'screen-saver')
  hintWindow.setVisibleOnAllWorkspaces(true)
  hintWindow.setFullScreenable(false)
  hintWindow.setIgnoreMouseEvents(true)

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { background: transparent; overflow: hidden; }
        .hint {
          background: rgba(30, 30, 36, 0.88);
          backdrop-filter: blur(12px);
          color: #fff;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          font-size: 13px;
          padding: 10px 16px;
          border-radius: 8px;
          text-align: center;
          white-space: nowrap;
          box-shadow: 0 2px 12px rgba(0,0,0,0.3);
          animation: fadeIn 0.3s ease-out;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #3b82f6;
          animation: pulse 1s ease-in-out infinite;
        }
        .text-main {
          font-weight: 500;
          color: #e5e5e5;
        }
        .text-sub {
          font-size: 11px;
          color: #888;
          margin-left: 2px;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      </style>
    </head>
    <body>
      <div class="hint">
        <div class="dot"></div>
        <span class="text-main">PP截图开启中</span>
        <span class="text-sub">按ESC取消</span>
      </div>
    </body>
    </html>
  `

  hintWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)

  hintWindow.once('ready-to-show', () => {
    if (hintWindow && !hintWindow.isDestroyed()) {
      hintWindow.show()
    }
  })

  setTimeout(() => {
    if (hintWindow && !hintWindow.isDestroyed()) {
      hintWindow.close()
      hintWindow = null
    }
  }, 2500)
}
