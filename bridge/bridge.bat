@echo off
REM ============================================================
REM  Roblox Studio Bridge - double-click to connect to Studio
REM  Keep this window open while you build. Ctrl+C to stop.
REM  v2 launcher: goto-flow, no recursive scans, pauses on error
REM  so the real error message always stays on screen.
REM ============================================================
title Roblox Studio Bridge
cd /d "%~dp0"

echo.
echo  ============================================================
echo   Roblox Studio Bridge
echo  ============================================================
echo.

REM --- bridge.js must sit next to this .bat ----------------------
if exist "%~dp0bridge.js" goto HAVE_JS
echo  [X] bridge.js is NOT in this folder.
echo      The .bat alone cannot run. Extract the full
echo      RobloxStudioBridge.zip and double-click bridge.bat
echo      inside that folder, next to bridge.js + config.json.
echo.
pause
exit /b 1
:HAVE_JS

REM --- Node.js check ---------------------------------------------
where node >nul 2>nul
if not errorlevel 1 goto HAVE_NODE
echo  [X] Node.js not found on PATH.
echo      Install Node.js LTS from https://nodejs.org then retry.
echo.
pause
exit /b 1
:HAVE_NODE
for /f "tokens=*" %%v in ('node --version') do echo  [OK] Node.js %%v

REM --- config.json (relay credentials) ---------------------------
if exist "%~dp0config.json" goto HAVE_CFG
echo  [!] config.json missing in this folder - Supabase relay will be OFF.
echo      Extract the full zip so config.json sits next to bridge.bat.
echo.
:HAVE_CFG

REM --- StudioMCP.exe quick check (top level only, no recursion) --
set "STUDIO_MCP_FOUND="
for /d %%d in ("%LOCALAPPDATA%\Roblox\Versions\*") do if exist "%%d\StudioMCP.exe" set "STUDIO_MCP_FOUND=%%d\StudioMCP.exe"
if defined STUDIO_MCP_FOUND goto HAVE_MCP
echo  [!] StudioMCP.exe not found yet.
echo      Open Roblox Studio once, then Assistant ^> ... menu ^> Manage MCP Servers
echo      ^> Enable Studio as MCP server. The bridge keeps retrying.
echo.
goto MCP_DONE
:HAVE_MCP
echo  [OK] StudioMCP.exe found.
:MCP_DONE

REM --- Tailscale (informational; relay does not need it) ----------
where tailscale >nul 2>nul
if errorlevel 1 goto NO_TS
for /f "tokens=*" %%i in ('tailscale ip -4 2^>nul') do echo  [OK] Tailscale IP: %%i
goto TS_DONE
:NO_TS
echo  [!] Tailscale CLI not found on PATH (localhost + relay still work).
:TS_DONE

REM --- Port check --------------------------------------------------
netstat -ano | findstr ":48741" | findstr "LISTENING" >nul
if errorlevel 1 goto PORT_FREE
echo  [!] Port 48741 is already in use - the bridge may already be running.
echo      Dashboard: http://127.0.0.1:48741/
echo.
:PORT_FREE

echo.
echo  Starting bridge on port 48741...
echo  Keep Roblox Studio open. The dashboard opens in your browser.
echo  Your token is printed below and saved to token.txt (keep it secret).
echo.

REM --- Start --------------------------------------------------------
node "%~dp0bridge.js"
set "EXITCODE=%ERRORLEVEL%"

echo.
echo  Bridge stopped (exit code %EXITCODE%).
echo  Log file: %~dp0bridge.log
echo  Still broken? Screenshot this window and send it to the AI.
echo.
pause
exit /b %EXITCODE%
