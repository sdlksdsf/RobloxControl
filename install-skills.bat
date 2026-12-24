@echo off
REM ============================================================
REM  Install the SyphoDev Roblox AI skills into Claude Code
REM  (Windows). Double-click this file.
REM  Copies skills\* to %USERPROFILE%\.claude\skills and
REM  agents\* to %USERPROFILE%\.claude\agents, with backup.
REM ============================================================
title Install Roblox AI Skills
cd /d "%~dp0"

echo.
echo  ============================================================
echo   Installing Roblox AI skills (18 skills + 7 agents)
echo  ============================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-skills.ps1"
set "EXITCODE=%ERRORLEVEL%"

echo.
if "%EXITCODE%"=="0" (
  echo  Done. Next steps:
  echo    1. Restart Claude Code.
  echo    2. Type:  /roblox-skills-setup
  echo    3. Then:  /create-roblox-game  or  use roblox-map / roblox-ui / roblox-vfx / roblox-3d-model
) else (
  echo  Installer finished with exit code %EXITCODE%. See messages above.
)
echo.
pause
exit /b %EXITCODE%
