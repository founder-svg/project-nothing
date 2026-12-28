@echo off
setlocal
set "PORT=4173"
set "SERVER=%~dp0game-3d\tools\serve.js"
set "URL=http://127.0.0.1:%PORT%/game-3d/index.html"

if not exist "%~dp0game-3d\index.html" (
  echo Game file not found: %~dp0game-3d\index.html
  pause
  exit /b 1
)

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
  echo Node.js is required to serve ES modules cleanly.
  echo Please install Node.js or run from a local HTTP server.
  pause
  exit /b 1
)

start "Gandhidham Metro 3D Server" /min node "%SERVER%" %PORT%
timeout /t 1 /nobreak >nul

set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"

if exist "%EDGE%" (
  start "" "%EDGE%" --app="%URL%"
) else if exist "%CHROME%" (
  start "" "%CHROME%" --app="%URL%"
) else (
  start "" "%URL%"
)
