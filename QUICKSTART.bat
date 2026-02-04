@echo off
REM ============================================
REM Stock Market Prediction - Quick Start
REM Windows Batch Script
REM ============================================

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║   📈 Stock Market Trend Prediction Platform       ║
echo ║   Quick Start Setup Script                        ║
echo ╚════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js not found! Download from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python not found! Download from https://python.org/
    pause
    exit /b 1
)

echo ✅ Node.js found: 
node --version

echo ✅ Python found: 
python --version

echo.
echo 📦 Installing dependencies...
echo.

REM Install root dependencies
echo Installing root dependencies...
call npm install

REM Install server dependencies
echo Installing backend dependencies...
cd server
call npm install
cd ..

REM Install client dependencies
echo Installing frontend dependencies...
cd client
call npm install
cd ..

REM Install ML dependencies
echo Installing ML dependencies...
cd ml_models
call pip install -r requirements.txt
cd ..

echo.
echo ✅ Installation complete!
echo.
echo 📝 Next steps:
echo.
echo 1. Update environment variables:
echo    - Copy server/.env.example to server/.env
echo    - Add your Finnhub API key
echo    - Add Firebase database URL
echo.
echo 2. Setup Firebase:
echo    - Go to https://firebase.google.com/
echo    - Create a project
echo    - Download service account key
echo    - Save as server/firebase-config.json
echo.
echo 3. Open 3 terminals and run:
echo    Terminal 1:  cd server && npm run dev
echo    Terminal 2:  cd client && npm start
echo    Terminal 3:  cd ml_models && python prediction_engine.py
echo.
echo 4. Open http://localhost:3000 in browser
echo.
echo 📚 For detailed setup: Read docs/SETUP_GUIDE.md
echo.
pause
