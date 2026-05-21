@echo off
chcp 65001 >nul
title Screenshot Pin Tool - 打包安装程序
echo ============================================
echo   Screenshot Pin Tool - 打包 Windows 安装程序
echo ============================================
echo.
echo 正在构建并打包，请耐心等待...
echo.
cd /d "%~dp0"
call npm run build:win
echo.
echo ============================================
echo   打包完成！安装程序在 release 目录中
echo ============================================
pause
