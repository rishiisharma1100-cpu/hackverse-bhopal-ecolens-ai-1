@echo off
setlocal
title EcoLens AI - Share Online
cd /d "%~dp0"

echo.
echo  EcoLens AI - creating a public link you can share...
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\share-online.ps1"
if errorlevel 1 (
  echo.
  echo  Sharing could not start. Read the message above, then try again.
  pause
)
