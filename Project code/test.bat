@echo off
echo Testing server setup...
echo.

cd "%~dp0"

REM Kill any existing node processes on port 8080
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8080" ^| find "LISTENING"') do (
    taskkill /f /pid %%a > nul 2>&1
)

echo Starting test server...
node test_server.js

pause 