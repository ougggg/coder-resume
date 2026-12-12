@echo off
setlocal
title coder-resume - Astro
pushd "%~dp0"
if errorlevel 1 goto directory_error

if not exist "node_modules\node\bin\node.exe" goto missing_dependencies
if not exist "node_modules\astro\bin\astro.mjs" goto missing_dependencies

set "ASTRO_TELEMETRY_DISABLED=1"
set "SITE_LAUNCH_OPEN=--open"
if /i "%~1"=="--no-open" set "SITE_LAUNCH_OPEN="
echo Starting coder-resume...
echo Local address: http://127.0.0.1:4321
echo If this port is busy, use the address printed by Astro below.
echo Keep this window open. Press Ctrl+C to stop.
echo.
"node_modules\node\bin\node.exe" "node_modules\astro\bin\astro.mjs" dev --host 127.0.0.1 --port 4321 %SITE_LAUNCH_OPEN%
set "SITE_LAUNCH_EXIT=%errorlevel%"
popd
if not "%SITE_LAUNCH_EXIT%"=="0" echo Startup failed. See the error above.
pause
exit /b %SITE_LAUNCH_EXIT%

:missing_dependencies
echo Project dependencies are missing.
echo Run npm ci in this project folder, then run this launcher again.
popd
pause
exit /b 1

:directory_error
echo Cannot access the project folder.
pause
exit /b 1
