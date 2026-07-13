@echo off
setlocal
title Ceramica Premium - dev server

REM Always run from this script's folder (so double-clicking works anywhere).
cd /d "%~dp0"

echo ============================================
echo   Ceramica Premium - starting preview
echo ============================================
echo.

REM Check Node is installed.
where node >nul 2>nul
if errorlevel 1 goto no_node

REM Install dependencies the first time (or if they were removed).
if not exist "node_modules" goto install
goto run

:install
echo Installing dependencies for the first time. This can take a minute...
call npm install
if errorlevel 1 goto install_failed
echo.
goto run

:run
REM Open the browser once the server has had a moment to boot.
start "" cmd /c "timeout /t 6 >nul & start http://localhost:3000"
echo Starting the site at http://localhost:3000
echo Leave this window open while you preview. Press Ctrl+C to stop.
echo.
REM Runs generate:catalog then next dev (see package.json).
call npm run dev
echo.
echo Server stopped.
goto end

:no_node
echo [!] Node.js was not found.
echo     Install it from https://nodejs.org  then run this file again.
goto end

:install_failed
echo.
echo [!] npm install failed. See the messages above.
goto end

:end
echo.
pause
