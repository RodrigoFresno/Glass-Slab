@echo off
cd /d "%~dp0"
if not exist node_modules (echo Execute install.cmd primeiro.& pause & exit /b 1)
npm run electron:dev
