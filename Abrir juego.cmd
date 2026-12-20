@echo off
if /i "%~1"=="--console" goto iniciar
start "Pokemon PvP" "%ComSpec%" /k call "%~f0" --console
exit /b

:iniciar
title Pokemon PvP - Juego
cd /d "%~dp0"
if errorlevel 1 goto error_carpeta
echo Iniciando Pokemon PvP...
echo Mantiene esta ventana abierta mientras juegas.
echo.
where node.exe >nul 2>&1
if errorlevel 1 goto error_node
if not exist "node_modules\vite\bin\vite.js" goto error_dependencias
node "scripts\start-game.mjs"
if errorlevel 1 goto error_inicio
goto fin
:error_inicio
echo.
echo Revisa los mensajes anteriores si el juego no se abrio.
goto fin

:error_carpeta
echo No se pudo abrir la carpeta del juego.
goto fin
:error_node
echo No se encontro Node.js. Instala una version actual de Node.js y vuelve a intentarlo.
goto fin
:error_dependencias
echo Faltan archivos del juego. Ejecuta npm install en esta carpeta y vuelve a intentarlo.
goto fin
:fin
echo.
echo Puedes cerrar esta ventana cuando termines de leer el mensaje.
