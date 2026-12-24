@echo off
REM ============================================================
REM  Roblox Studio Bridge - double-click to connect to Studio
REM  Keep this window open while you build. Ctrl+C to stop.
REM ============================================================
title Roblox Studio Bridge
cd /d "%~dp0"

echo.
echo  ============================================================
echo   Roblox Studio Bridge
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

REM --- 2. Already running? --------------------------------------
powershell -NoProfile -NonInteractive -Command "try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://127.0.0.1:48741/health; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>nul
if not errorlevel 1 (
  echo  [OK] Bridge is already running. Opening dashboard...
  start "" "http://127.0.0.1:48741/"
  pause
  exit /b 0
)

REM --- 3. StudioMCP.exe check -----------------------------------
set "STUDIO_MCP_FOUND="
if exist "%LOCALAPPDATA%\Roblox\Versions" (
  for /r "%LOCALAPPDATA%\Roblox\Versions" %%f in (StudioMCP.exe) do set "STUDIO_MCP_FOUND=%%f"
)
if defined STUDIO_MCP_FOUND (
  echo  [OK] StudioMCP.exe found: %STUDIO_MCP_FOUND%
) else (
  echo  [!] StudioMCP.exe not found yet.
  echo      Open Roblox Studio once, then in Studio:
  echo      Assistant ^> ... menu ^> Manage MCP Servers ^> Enable Studio as MCP server.
  echo      The bridge will keep retrying in the background.
  echo.
)

REM --- 4. Tailscale check ---------------------------------------
where tailscale >nul 2>nul
if errorlevel 1 (
  echo  [!] Tailscale CLI not found on PATH (localhost still works).
) else (
  for /f "tokens=*" %%i in ('tailscale ip -4 2^>nul') do echo  [OK] Tailscale IP: %%i
)

REM --- 5. Port check --------------------------------------------
netstat -ano | findstr ":48741" | findstr "LISTENING" >nul
if not errorlevel 1 (
  echo  [!] Port 48741 is already in use by another program.
  echo      If the bridge is already running, just open http://127.0.0.1:48741/
  echo.
)

REM --- 6. Firewall hint (needs admin; safe to ignore failure) ---
netsh advfirewall firewall show rule name="Roblox Studio Bridge" >nul 2>nul
if errorlevel 1 (
  netsh advfirewall firewall add rule name="Roblox Studio Bridge" dir=in action=allow protocol=TCP localport=48741 profile=private,domain >nul 2>nul
)

echo.
echo  Starting bridge on port 48741...
echo  Open Roblox Studio and keep it open. The dashboard will open in your browser.
echo  Your token is printed below and saved to token.txt (keep it secret).
echo.

REM --- 7. Start the bridge --------------------------------------
node bridge.js
set "EXITCODE=%ERRORLEVEL%"

echo.
echo  Bridge stopped (exit code %EXITCODE%).
echo  Log file: %~dp0bridge.log
echo.
pause
exit /b %EXITCODE%
