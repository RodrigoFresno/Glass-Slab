@echo off
setlocal
title Glass Slab Studio - Instalador
cd /d "%~dp0"
echo.
echo ==========================================
echo       GLASS SLAB STUDIO - INSTALADOR
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js nao encontrado. Instale Node.js LTS em https://nodejs.org
 pause
 exit /b 1
)
echo.
echo [1/4] Instalando dependencias...
call npm install
if errorlevel 1 goto erro
echo.
echo [2/4] Preparando Tailwind CSS v4...
call npm install -D tailwindcss @tailwindcss/vite
if errorlevel 1 goto erro
echo.
echo [3/4] Instalando o componente ORIGINAL ReactDrops...
if not exist "src\components\glass-slab-logo\glass-slab-logo.tsx" (
 call npx shadcn@latest add https://reactdrops.dev/r/glass-slab-logo.json
 if errorlevel 1 goto erro
) else (
 echo Componente ja instalado; mantendo os arquivos existentes.
)
if not exist "src\components\glass-slab-logo\glass-slab-logo.css" (
 echo ERRO: CSS original do componente nao encontrado.
 goto erro
)
echo.
echo [4/4] Compilando e criando instalador Windows...
call npm run dist
if errorlevel 1 goto erro
echo.
echo CONCLUIDO! O instalador .exe esta na pasta release.
pause
exit /b 0
:erro
echo.
echo Ocorreu um erro. Copie a mensagem acima para suporte.
pause
exit /b 1
