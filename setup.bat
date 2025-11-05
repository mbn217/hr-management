@echo off
REM HR Management API - Setup Script (Windows)
REM This script automates the initial setup process

echo.
echo ========================================
echo HR Management API - Setup Script
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js 18+ first.
    exit /b 1
)
echo [OK] Node.js found
node --version

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] npm is not installed. Please install npm first.
    exit /b 1
)
echo [OK] npm found
npm --version

REM Check if Docker is installed
where docker >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Docker is not installed. Please install Docker first.
    exit /b 1
)
echo [OK] Docker found
docker --version

REM Check if docker-compose is installed
where docker-compose >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] docker-compose is not installed. Please install Docker Compose first.
    exit /b 1
)
echo [OK] docker-compose found
docker-compose --version
echo.

REM Step 1: Install dependencies
echo ========================================
echo Step 1/4: Installing npm dependencies...
echo ========================================
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to install dependencies
    exit /b 1
)
echo [OK] Dependencies installed
echo.

REM Step 2: Create .env file
echo ========================================
echo Step 2/4: Creating .env file...
echo ========================================
if exist .env (
    echo [WARNING] .env file already exists. Skipping...
) else (
    copy env.example .env
    echo [OK] .env file created
)
echo.

REM Step 3: Start pre-populated MySQL with Docker
echo ========================================
echo Step 3/4: Starting pre-populated MySQL container...
echo This includes 107 employees with sample HR data
echo ========================================
docker-compose up -d
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Failed to start MySQL container
    exit /b 1
)
echo [OK] MySQL container started
echo.

REM Step 4: Wait for MySQL to be ready
echo ========================================
echo Step 4/4: Waiting for MySQL (20 seconds)...
echo ========================================
timeout /t 20 /nobreak
echo [OK] MySQL should be ready
echo.

REM Success message
echo ========================================
echo Setup completed successfully!
echo ========================================
echo.
echo To start the application, run:
echo   npm run start:dev
echo.
echo The API will be available at:
echo   http://localhost:3000
echo.
echo Test the API:
echo   curl http://localhost:3000/health
echo   curl http://localhost:3000/employees
echo.
echo The database includes:
echo   - 107 employees
echo   - 27 departments
echo   - 19 job titles
echo   - 23 locations
echo.
echo For more information, see:
echo   - README.md (full documentation)
echo   - QUICKSTART.md (quick start guide)
echo.
echo Happy coding!
echo.

pause

