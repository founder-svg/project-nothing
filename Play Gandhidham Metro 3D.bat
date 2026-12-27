@echo off
setlocal
set "GAME=%~dp0game-3d\index.html"
if not exist "%GAME%" (
  echo Game file not found: %GAME%
  pause
  exit /b 1
)
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if exist "%EDGE%" (
  start "" "%EDGE%" --app="file:///%GAME:\=/%" --allow-file-access-from-files
) else if exist "%CHROME%" (
  start "" "%CHROME%" --app="file:///%GAME:\=/%" --allow-file-access-from-files
) else (
  start "" "%GAME%"
)
