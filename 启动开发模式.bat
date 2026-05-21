@echo off
chcp 65001 >nul
title Screenshot Pin Tool - 开发模式
echo ============================================
echo   Screenshot Pin Tool - 启动开发模式
echo ============================================
echo.
echo 正在启动...
echo.
cd /d "%~dp0"
call npm run dev
pause
