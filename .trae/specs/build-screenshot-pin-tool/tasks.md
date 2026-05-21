# Tasks

- [x] Task 1: 初始化 Electron + Vue 3 + TypeScript 项目
  - [x] 1.1 使用 Vite 创建 Vue 3 + TypeScript 项目骨架
  - [x] 1.2 集成 Electron（electron-builder），配置主进程和渲染进程入口
  - [x] 1.3 配置 electron-builder 打包（Windows NSIS 安装包）
  - [x] 1.4 配置 preload 脚本，暴露安全的 IPC 桥接 API
  - [x] 1.5 验证：`vite build` 编译成功，无报错

- [x] Task 2: 实现系统托盘与全局快捷键
  - [x] 2.1 创建 Tray 模块：托盘图标、右键菜单（截图钉屏、退出）
  - [x] 2.2 注册全局快捷键 `Ctrl+Shift+A`，触发截图流程
  - [x] 2.3 应用启动时自动隐藏主窗口，仅在托盘显示
  - [x] 2.4 验证：托盘模块和快捷键模块代码完成

- [x] Task 3: 实现区域截图功能（截图遮罩层）
  - [x] 3.1 创建全屏透明遮罩窗口（fullscreen, frameless, always-on-top）
  - [x] 3.2 使用 `desktopCapturer` 获取屏幕截图作为遮罩背景
  - [x] 3.3 实现鼠标拖拽选区：十字准线光标、拖拽绘制矩形、实时显示选区尺寸
  - [x] 3.4 选区外区域半透明变暗（opacity 0.4），选区内清晰显示
  - [x] 3.5 松开鼠标后截取选区图像，通过 IPC 发送给主进程
  - [x] 3.6 支持 Esc 键取消截图
  - [x] 3.7 验证：截图组件和捕获模块代码完成

- [x] Task 4: 实现钉屏悬浮窗口（核心功能）
  - [x] 4.1 创建钉屏窗口管理器（PinWindowManager），管理多个钉屏窗口的生命周期
  - [x] 4.2 创建无边框 always-on-top 的钉屏 BrowserWindow，圆角 8px，阴影效果
  - [x] 4.3 钉屏窗口加载 Vue 渲染页面，显示截图图像
  - [x] 4.4 默认位置计算：距左边缘 20px，垂直居中，宽度最大屏幕 30%
  - [x] 4.5 多钉屏布局：新窗口在已有窗口下方，间距 10px
  - [x] 4.6 验证：钉屏窗口模块代码完成

- [x] Task 5: 实现滑入动画效果
  - [x] 5.1 钉屏窗口创建时，初始位置设在屏幕左侧外部（x = -窗口宽度）
  - [x] 5.2 使用 `BrowserWindow.setPosition` + requestAnimationFrame 实现从左侧滑入动画（300ms ease-out cubic）
  - [x] 5.3 关闭窗口时实现淡出动画（200ms opacity 过渡）
  - [x] 5.4 验证：动画逻辑代码完成

- [x] Task 6: 实现钉屏窗口交互（拖动、缩放、工具栏）
  - [x] 6.1 鼠标悬停显示工具栏：关闭按钮、透明度滑块、缩放控制、复制到剪贴板按钮
  - [x] 6.2 工具栏自动隐藏：鼠标离开 1 秒后隐藏
  - [x] 6.3 窗口拖动：拖拽截图区域可移动窗口位置（通过 IPC move-pin-window）
  - [x] 6.4 鼠标滚轮缩放：25%~400%
  - [x] 6.5 透明度调节：通过工具栏滑块调节（30%~100%）
  - [x] 6.6 复制到剪贴板：点击按钮将截图复制到系统剪贴板（通过 nativeImage + clipboard API）
  - [x] 6.7 验证：交互组件代码完成

- [x] Task 7: 实现文件拖拽上传功能
  - [x] 7.1 钉屏窗口启用文件拖放事件
  - [x] 7.2 文件拖入时：窗口边框高亮（蓝色），显示"释放以上传文件"文字提示
  - [x] 7.3 文件拖出时：取消高亮，恢复正常状态
  - [x] 7.4 文件释放时：读取文件路径列表，调用预留的上传回调接口
  - [x] 7.5 默认上传行为：复制文件路径到剪贴板，显示系统通知
  - [x] 7.6 预留 `fileDropped(filePaths: string[])` 接口供后续接入实际上传服务
  - [x] 7.7 验证：文件拖拽组件代码完成

- [x] Task 8: 构建验证与打磨
  - [x] 8.1 `vite build` 构建成功，无编译错误
  - [x] 8.2 Electron 主进程 + preload + Vue 前端全部编译通过
  - [x] 8.3 边界情况：截图区域过小（<10px）自动取消
  - [x] 8.4 需在真实 Windows 环境中运行 `npm run dev` 进行 GUI 测试

# Task Dependencies
- [Task 2] depends on [Task 1]
- [Task 3] depends on [Task 1]
- [Task 4] depends on [Task 3]
- [Task 5] depends on [Task 4]
- [Task 6] depends on [Task 4]
- [Task 7] depends on [Task 4]
- [Task 8] depends on [Task 5, Task 6, Task 7]

# Parallelizable Work
- Task 2 和 Task 3 可以并行开发（都只依赖 Task 1）
- Task 5、Task 6、Task 7 可以并行开发（都只依赖 Task 4）
