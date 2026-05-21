# 三大新功能 Spec

## Why
在基础截图钉屏功能已完成后，需要新增三个核心功能提升用户体验：拖拽截图到外部应用、截图历史记忆、左侧面板收纳模式。按实现难度从低到高依次交付。

## What Changes
- 新增截图拖拽到外部应用功能（通过 `webContents.startDrag` 将截图作为文件拖拽到微信、网页上传组件等）
- 新增截图历史记录系统（自动保存截图到本地，支持浏览/搜索/恢复历史截图）
- 新增左侧面板模式（1/8 屏幕固定面板，容纳多张截图，可切换查看）
- **BREAKING** 截图完成后的流程需要分叉：独立窗口模式 vs 面板模式

## Impact
- Affected code: electron/pin-window.ts, electron/capture.ts, electron/tray.ts, electron/preload.ts, src/components/PinWindow.vue, src/env.d.ts
- New files: electron/drag-out.ts, electron/history.ts, electron/pin-panel.ts, src/components/HistoryPanel.vue, src/components/PinPanel.vue

## ADDED Requirements

### Requirement: 拖拽截图到外部应用
系统应当支持将钉屏窗口中的截图拖拽到外部应用（如微信对话窗口、网页图片上传组件），以 PNG 文件的形式传递。

#### Scenario: 拖拽截图到微信
- **WHEN** 用户从钉屏窗口拖拽截图图片
- **THEN** 截图被保存为临时 PNG 文件
- **AND** 通过 `webContents.startDrag` 以原生文件拖拽形式传递
- **AND** 在目标应用（微信）中可以粘贴/接收为图片文件

#### Scenario: 拖拽截图到网页上传组件
- **WHEN** 用户将钉屏截图拖拽到浏览器中的图片上传区域
- **THEN** 网页的上传组件接收到该 PNG 文件
- **AND** 用户可以正常完成上传操作

#### Scenario: 拖拽后确认
- **WHEN** 拖拽操作完成（用户松开鼠标）
- **THEN** 系统显示通知"截图已发送到目标应用"

### Requirement: 截图历史记录
系统应当自动保存每次截图到本地文件系统，并提供历史浏览界面。用户可以查看、搜索、恢复之前的截图。

#### Scenario: 自动保存截图
- **WHEN** 用户完成一次截图
- **THEN** 截图自动保存到 `AppData/Local/screenshot-pin-tool/history/{date}/` 目录
- **AND** 截图信息写入 JSON 索引文件（含时间戳、尺寸、文件路径）

#### Scenario: 浏览历史记录
- **WHEN** 用户通过托盘菜单点击"历史记录"或按快捷键 `Ctrl+Shift+H`
- **THEN** 打开历史记录面板，以时间线+缩略图网格形式展示
- **AND** 按日期分组显示（今天、昨天、更早）
- **AND** 每个缩略图显示截图时间和尺寸

#### Scenario: 从历史恢复截图
- **WHEN** 用户在历史面板中点击某张截图
- **THEN** 该截图以预览大图形式显示
- **AND** 用户可以点击"重新钉屏"将该截图重新钉到屏幕上

#### Scenario: 删除历史记录
- **WHEN** 用户在历史面板中右键点击某张截图并选择"删除"
- **THEN** 该截图从历史列表中移除，本地文件被删除

### Requirement: 左侧面板模式
系统应当提供一种面板模式，将截图固定在屏幕左侧一个 1/8 大小的区域内，面板内可容纳多张截图，支持切换查看。

#### Scenario: 切换到面板模式
- **WHEN** 用户在托盘菜单或设置中选择"面板模式"
- **THEN** 后续截图将显示在左侧面板中，而非独立悬浮窗口
- **AND** 面板宽度约为屏幕宽度的 12.5%（1/8），高度为屏幕高度
- **AND** 面板固定在屏幕左侧，always-on-top

#### Scenario: 面板内多截图切换
- **WHEN** 面板中有多张截图
- **THEN** 面板顶部显示缩略图标签栏，最多显示 4 个缩略图
- **AND** 点击缩略图可切换主显示区域的截图内容
- **AND** 当前选中的截图在主区域完整显示

#### Scenario: 面板内截图操作
- **WHEN** 用户在面板中查看某张截图
- **THEN** 可以复制到剪贴板、拖拽到外部应用、调整透明度、删除该截图
- **AND** 可以拖拽面板边缘调整宽度

#### Scenario: 切换回独立窗口模式
- **WHEN** 用户在托盘菜单中选择"独立窗口模式"
- **THEN** 后续截图恢复为独立悬浮窗口展示

## MODIFIED Requirements

### Requirement: 托盘菜单
托盘菜单增加以下选项：面板模式/独立窗口模式切换、历史记录、清除历史。

### Requirement: 截图完成流程
截图完成后，根据当前模式（独立窗口/面板）选择不同的展示方式。同时自动保存截图到历史记录。
