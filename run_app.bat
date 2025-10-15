@echo off
echo Starting Money Matrix Application...
echo.

REM Change to the directory containing this batch file
cd "%~dp0"

REM Check if Node.js is installed
node --version > nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Install dependencies if needed
echo Checking and installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error installing dependencies!
    pause
    exit /b 1
)

REM Kill any existing node processes on port 8080
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8080" ^| find "LISTENING"') do (
    taskkill /f /pid %%a > nul 2>&1
)

echo.
echo Starting server...
echo.

REM Start the server
start /b cmd /c "node server.js > server_output.log 2>&1"

REM Wait a moment for the server to start
timeout /t 3 /nobreak > nul

REM Check if the server is running by trying to access the test endpoint
curl -s http://localhost:8080/test > nul
if %errorlevel% neq 0 (
    echo Error: Server failed to start!
    echo Checking server output:
    type server_output.log
    echo.
    echo Please check:
    echo 1. If MySQL is running
    echo 2. If port 8080 is free
    echo 3. Check server_output.log for more details
    pause
    exit /b 1
)

echo Server started successfully!
echo.
echo Opening dashboard in your default browser...
timeout /t 2 /nobreak > nul

REM Open the browser
start http://localhost:8080/dashboard.html

echo.
echo Server is running! To stop the server, close this window.
echo You can view server logs in server_output.log
echo.

REM Keep the window open and show the log
type server_output.log
echo.
echo Monitoring server output... (Close this window to stop the server)
timeout /t 2 /nobreak > nul

REM Continue showing log output
powershell -Command "Get-Content server_output.log -Wait" 