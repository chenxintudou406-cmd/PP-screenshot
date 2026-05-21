# Checklist

## 项目初始化
- [x] Electron + Vue 3 + TypeScript 项目构建成功（`vite build` 无报错）
- [x] preload 脚本正确暴露 IPC 桥接 API，渲染进程可通过 `window.electronAPI` 调用

## 系统托盘与快捷键
- [x] 托盘模块代码完成：动态生成图标、右键菜单（截图钉屏、退出）
- [x] 全局快捷键 `CommandOrControl+Shift+A` 注册代码完成
- [x] 主窗口默认隐藏，仅托盘运行（`show: false` + `mainWindow.hide()`）
- [ ] 需在真实 Windows 环境中验证 GUI 交互

## 区域截图
- [x] 全屏透明遮罩窗口创建代码完成（frameless, transparent, always-on-top, screen-saver 级别）
- [x] `desktopCapturer` 获取屏幕截图，考虑 DPI 缩放因子
- [x] 鼠标拖拽选区：十字准线、矩形绘制、实时尺寸显示
- [x] 选区外区域半透明变暗（rgba(0,0,0,0.4)），选区内清晰
- [x] Canvas 裁剪选区图像，通过 IPC `capture-complete` 发送
- [x] Esc 键取消截图，截图区域 <10px 自动取消

## 钉屏悬浮窗口
- [x] `PinWindowManager` 管理多个钉屏窗口生命周期
- [x] 无边框 always-on-top（floating 级别），transparent，无阴影
- [x] Vue 渲染页面显示截图图像，带圆角和阴影 CSS
- [x] 默认位置：距左边缘 20px，垂直居中，宽度最大屏幕 30%
- [x] 多钉屏纵向排列，间距 10px，超出屏幕时边界修正

## 滑入动画
- [x] 初始位置在屏幕左侧外部（x = -窗口宽度 - 10）
- [x] `requestAnimationFrame` + ease-out cubic 缓动实现 300ms 滑入动画
- [x] 关闭时 CSS `fade-out` 类实现 200ms 淡出动画

## 窗口交互
- [x] 鼠标悬停显示工具栏（复制、放大、缩小、透明度滑块、关闭）
- [x] 工具栏自动隐藏：鼠标离开 1 秒后隐藏
- [x] 窗口拖动：通过 IPC `move-pin-window` 实现跨进程窗口移动
- [x] 鼠标滚轮缩放：25%~400%，显示缩放百分比
- [x] 透明度调节：30%~100%，通过 CSS opacity 实时调整
- [x] 复制到剪贴板：`nativeImage.createFromDataURL` + `clipboard.writeImage`

## 文件拖拽上传
- [x] 文件拖入时蓝色边框高亮 + "释放以上传文件"提示
- [x] 文件拖出时高亮取消
- [x] 文件释放时通过 IPC `file-dropped` 传递文件路径列表
- [x] 默认行为：复制文件路径到剪贴板 + 系统通知
- [x] `fileDropped(filePaths: string[])` 接口已预留

## 整体验证
- [x] `vite build` 构建成功（前端 33 模块 + 主进程 4 模块 + preload 1 模块）
- [x] 所有 TypeScript 编译通过
- [ ] 需在真实 Windows 10/11 环境中运行 `npm run dev` 进行端到端 GUI 测试
