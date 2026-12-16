@echo off
setlocal

set "PROFILE_DIR=%USERPROFILE%\ChromeGardenProfile"
set "GAME_URL=https://www.wanyiwan.top/login/xjskp"
set "CHROME="

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"

if not defined CHROME (
  echo Google Chrome not found. Please install Google Chrome first.
  pause
  exit /b 1
)

start "" "%CHROME%" --user-data-dir="%PROFILE_DIR%" --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling "%GAME_URL%"
endlocal
