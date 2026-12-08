@echo off
setlocal enabledelayedexpansion
title EcoLens AI
cd /d "%~dp0"

rem Prefer the bundled Node runtime so this folder works even without Node installed.
set "NODE_HOME=%~dp0runtime\node"
if not exist "%NODE_HOME%\node.exe" set "NODE_HOME=%LOCALAPPDATA%\Programs\nodejs"

if exist "%NODE_HOME%\node.exe" (
  set "PATH=%NODE_HOME%;%PATH%"
) else (
  where node >nul 2>nul
  if errorlevel 1 (
    echo.
    echo  Node.js was not found.
    echo  Install Node.js 20+ from https://nodejs.org and run this file again.
    echo.
    pause
    exit /b 1
  )
)

if not exist "node_modules\vite\bin\vite.js" (
  echo.
  echo  First run: installing dependencies. This may take a minute...
  echo.
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo  Dependency install failed. Please check your internet connection.
    echo.
    pause
    exit /b 1
  )
)

if not exist "dist\index.html" (
  echo.
  echo  First run: building the installable app...
  echo.
  call npm.cmd run build
  if errorlevel 1 (
    echo.
    echo  Build failed. Please check the messages above.
    echo.
    pause
    exit /b 1
  )
)

set "LANIP="
for /f "usebackq delims=" %%i in (`powershell -NoProfile -Command "$r = Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue | Sort-Object RouteMetric | Select-Object -First 1; if ($r) { (Get-NetIPAddress -InterfaceIndex $r.InterfaceIndex -AddressFamily IPv4 -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty IPAddress) }"`) do set "LANIP=%%i"

echo.
echo  ============================================
echo   EcoLens AI - starting the app...
echo.
echo   This laptop:  http://127.0.0.1:5199
if defined LANIP echo   Phone/tablet: http://!LANIP!:5199
if defined LANIP echo                 - open on the same Wi-Fi network -
echo.
echo   Install as an app: look for the Install icon in
echo   Chrome or Edge's address bar, or use Edge menu
echo   ^> Apps ^> Install this site as an app.
echo.
echo   Share with a phone or another laptop:
echo   permanent link: https://ecolens-ai-1.netlify.app
echo   (for a temporary test link, run SHARE-ONLINE.cmd)
echo.
echo   Keep this window open. Close it to stop the app.
echo  ============================================
echo.

call npm.cmd run preview -- --host 0.0.0.0 --port 5199 --strictPort --open

echo.
echo  EcoLens AI has stopped.
pause
