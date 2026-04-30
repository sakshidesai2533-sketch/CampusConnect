@echo off
setlocal

REM CampusConnect - Start Expo (Windows)
REM Double-click this file to start the dev server.

cd /d "%~dp0"

REM Prefer the Node.js install in Program Files (recommended).
set "NODE_EXE=C:\Program Files\nodejs\node.exe"

if exist "%NODE_EXE%" (
  "%NODE_EXE%" "node_modules\expo\bin\cli" start
) else (
  REM Fallback to whatever node is on PATH.
  node "node_modules\expo\bin\cli" start
)

endlocal
