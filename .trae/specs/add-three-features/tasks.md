# Tasks

## Phase 1: 拖拽截图到外部应用

- [x] Task 1: 实现截图拖拽到外部应用功能
  - [x] 1.1 创建 `electron/drag-out.ts`：将 dataUrl 保存为临时 PNG 文件，提供 `saveTempImage()` 函数
  - [x] 1.2 在 `electron/preload.ts` 中添加 `startDragOut(imageDataUrl)` IPC 通道
  - [x] 1.3 在 `electron/pin-window.ts` 中添加 `drag-out-start` IPC 处理器，调用 `webContents.startDrag()`
  - [x] 1.4 修改 `src/components/PinWindow.vue`：图片元素添加 `draggable="true"`，监听 `dragstart` 事件
  - [x] 1.5 拖拽完成后显示系统通知"截图已发送到目标应用"
  - [x] 1.6 更新 `src/env.d.ts` 添加新 API 类型
  - [x] 1.7 构建验证通过

## Phase 2: 截图历史记录

- [x] Task 2: 创建历史记录存储模块
  - [x] 2.1 创建 `electron/history.ts`：saveToHistory / getHistoryList / deleteHistoryItem / clearHistory / readHistoryImage
  - [x] 2.2 JSON 索引格式：`{ id, filePath, timestamp, width, height, fileSize }`
  - [x] 2.3 在 `electron/preload.ts` 中添加历史相关 IPC 通道
  - [x] 2.4 构建验证通过

- [x] Task 3: 创建历史记录面板 UI
  - [x] 3.1 创建 `src/components/HistoryPanel.vue`：时间线 + 缩略图网格 + 大图预览 + 右键菜单
  - [x] 3.2 添加路由 `/history` 到 `src/router.ts`
  - [x] 3.3 创建 `electron/history-window.ts`：历史面板窗口管理
  - [x] 3.4 托盘菜单添加"历史记录"选项，快捷键 `Ctrl+Shift+H`
  - [x] 3.5 构建验证通过

- [x] Task 4: 截图完成时自动保存到历史
  - [x] 4.1 修改 `electron/capture.ts`：截图完成后调用 `saveToHistory()` 自动保存
  - [x] 4.2 构建验证通过

## Phase 3: 左侧面板模式

- [x] Task 5: 创建面板窗口管理模块
  - [x] 5.1 创建 `electron/pin-panel.ts`：createPinPanel / addScreenshotToPanel / destroyPinPanel
  - [x] 5.2 面板窗口属性：always-on-top、frameless、左侧固定、宽度 1/8 屏幕
  - [x] 5.3 添加 IPC 通道：panel-add-screenshot、panel-component-ready、close-pin-panel
  - [x] 5.4 构建验证通过

- [x] Task 6: 创建面板 Vue 组件
  - [x] 6.1 创建 `src/components/PinPanel.vue`：缩略图标签栏 + 主显示区域 + 底部工具栏
  - [x] 6.2 添加路由 `/panel` 到 `src/router.ts`
  - [x] 6.3 面板组件挂载后发送 `panel-component-ready` IPC
  - [x] 6.4 构建验证通过

- [x] Task 7: 模式切换集成
  - [x] 7.1 创建 `electron/settings.ts`：管理当前模式（独立窗口/面板），持久化到本地配置
  - [x] 7.2 修改 `electron/capture.ts`：截图完成后根据当前模式分发到 pin-window 或 pin-panel
  - [x] 7.3 修改 `electron/tray.ts`：托盘菜单添加"面板模式" checkbox 切换选项（动态菜单）
  - [x] 7.4 修改 `electron/preload.ts` 和 `src/env.d.ts`：添加模式切换相关 API
  - [x] 7.5 构建验证通过

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 2]
- [Task 4] depends on [Task 2]
- [Task 5] depends on [Task 1, Task 4]
- [Task 6] depends on [Task 5]
- [Task 7] depends on [Task 5, Task 6]

# Delivery Order
Phase 1 (Task 1) → Phase 2 (Task 2, 3, 4) → Phase 3 (Task 5, 6, 7) → 最终构建验证 ✅
