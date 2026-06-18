@echo off
title TaskFlow MERN Launcher
echo ===================================================
echo               Starting TaskFlow MERN App
echo ===================================================
echo.

:: Add portable Node to path for this session
set PATH=%~dp0.node;%PATH%

echo Verification of Node environment:
call node -v
call npm -v
echo.

echo Launching Express backend server...
start cmd /k "title TaskFlow Backend && echo Launching Backend API... && cd backend && node server.js"

echo Launching Vite React frontend...
start cmd /k "title TaskFlow Frontend && echo Launching Frontend dev server... && cd frontend && npm run dev"

echo.
echo ===================================================
echo Both services are booting!
echo Backend API available at: http://localhost:5000
echo Frontend dev server starting shortly.
echo ===================================================
pause
