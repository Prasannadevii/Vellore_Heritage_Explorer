@echo off
echo ========================================================
echo Starting Vellore Discover Full-Stack Platform...
echo ========================================================

echo 1. Checking MongoDB Service...
sc query MongoDB | find "RUNNING" >nul
if errorlevel 1 (
    echo Starting MongoDB service...
    net start MongoDB
) else (
    echo MongoDB service is already running.
)

echo 2. Starting Node.js Backend + Frontend Server (Port 5000)...
cd /d "%~dp0backend"
start "Vellore Discover Server" cmd /k "node server.js"
timeout /t 3 /nobreak >nul

echo ========================================================
echo Vellore Discover is LIVE!
echo Open: http://localhost:5000/index.html
echo ========================================================
start "" "http://localhost:5000/index.html"
pause
