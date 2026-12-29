@echo off
REM ============================================================
REM  Blender Bridge - double-click to connect Blender to the CEO chat
REM  Keep Blender + this window open while building. Ctrl+C stops.
REM  SAFETY: this bridge runs Python inside YOUR Blender via the
REM  official Blender Lab MCP addon (localhost only, never public).
REM ============================================================
title Blender Bridge
cd /d "%~dp0"

echo.
echo  ============================================================
echo   Blender Bridge (for hard 3D models on this PC)
echo  ============================================================
echo.

REM --- 1. Node.js check -----------------------------------------
where node >nul 2>nul
if errorlevel 1 (
  echo  [X] Node.js not found on PATH.
  echo      Download and install Node.js LTS from https://nodejs.org
  echo      Then double-click this file again.
  echo.
  pause
  exit /b 1
)
for /f "tokens=*" %%v in ('node --version') do echo  [OK] Node.js %%v

REM --- 2. Blender MCP server check (port 9876) ------------------
netstat -ano | findstr ":9876" | findstr "LISTENING" >nul
if errorlevel 1 (
  echo  [!] Blender MCP server NOT listening on port 9876 yet.
  echo      In Blender: Edit ^> Preferences ^> tick "Allow Online Access",
  echo      then Add-ons ^> MCP ^> Start MCP Bridge Server.
  echo      The bridge will keep working once Blender's server is up -
  echo      commands simply fail until then. Start it now if you can.
  echo.
) else (
  echo  [OK] Blender MCP server listening on port 9876.
)

echo.
echo  Starting Blender bridge on http://127.0.0.1:48742/ ...
echo  Relay settings come from config.json (same Supabase project).
echo  Leave Blender open with the MCP server started.
echo  Only run Python you trust - the CEO chat reviews scripts first.
echo.

REM --- 3. Start ---------------------------------------------------
node blender-bridge.js
set "EXITCODE=%ERRORLEVEL%"

echo.
echo  Blender bridge stopped (exit code %EXITCODE%).
echo  Log file: %~dp0blender-bridge.log
echo.
pause
exit /b %EXITCODE%
