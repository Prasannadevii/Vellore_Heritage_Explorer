@echo off
echo ========================================================
echo Starting Vellore Discover Full-Stack Platform...
echo ========================================================

echo 1. Starting MongoDB Database (D:\mongodb_data)...
start "MongoDB" /b "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe" --dbpath "D:\mongodb_data" --port 27017 --bind_ip 127.0.0.1
timeout /t 3 /nobreak >nul

echo 2. Starting Node.js Backend Server (Port 5000)...
cd backend
start "Backend" /b node server.js
timeout /t 2 /nobreak >nul

echo 3. Starting Frontend Static Server (Port 3000)...
cd ..\frontend
start "Frontend" /b python -m http.server 3000
cd ..

echo ========================================================
echo Vellore Discover is LIVE!
echo Main App:     http://localhost:5000/
echo Frontend:     http://localhost:3000/
echo ========================================================
pause
