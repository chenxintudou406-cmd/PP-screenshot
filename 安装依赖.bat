@echo off
chcp 65001 >nul
title 安装项目依赖
echo ============================================
echo   Screenshot Pin Tool - 安装依赖
echo ============================================
echo.
echo 正在安装项目依赖，请耐心等待...
echo.
cd /d "%~dp0"
call npm install
echo.
echo ============================================
echo   依赖安装完成！
echo ============================================
pause
