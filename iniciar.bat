@echo off
title Trivia Chat
cd /d "%~dp0"

cls
echo -----------------------------
echo   Trivia Chat - Iniciando
echo -----------------------------
echo.

where node >nul 2>nul
if errorlevel 1 (
    cls
    echo -----------------------------
    echo Node.js no esta instalado
    echo -----------------------------
    echo.
    echo Para ejecutar esta app necesita Node.js
    echo.
    echo 1. Vaya a https://nodejs.org
    echo 2. Descargue la version LTS
    echo 3. Ejecute el instalador
    echo 4. Abra INICIAR.BAT de nuevo
    echo.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    cls
    echo -----------------------------
    echo Instalando dependencias
    echo -----------------------------
    echo.
    echo Espere un momento...
    echo.
    call npm install
    if errorlevel 1 (
        cls
        echo -----------------------------
        echo Error al instalar
        echo -----------------------------
        echo.
        echo Revise su conexion a internet
        echo.
        pause
        exit /b 1
    )
)

cls
echo -----------------------------
echo Trivia Chat - Iniciado
echo -----------------------------
echo.
echo Abriendo el navegador...
echo.
echo http://localhost:3000
echo.
echo Para cerrar: cierre esta ventana
echo.

start "" "http://localhost:3000"
node server.js
pause