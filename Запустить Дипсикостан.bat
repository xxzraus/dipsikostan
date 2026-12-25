@echo off
setlocal
set "SITE=%~dp0dist\index.html"
if not exist "%SITE%" set "SITE=%~dp0index.html"
if not exist "%SITE%" (
  echo [Dipsikostan] index.html not found.
  echo Run "npm install" and "npm run build" in this folder first.
  pause
  exit /b 1
)
start "" "%SITE%"
exit /b 0
