@echo off
echo Starting StyleSense AI...

:: Add Node.js to PATH for this session
set "PATH=%PATH%;C:\Program Files\nodejs"

echo Starting Backend...
start "StyleSense Backend" cmd /k "cd backend && python main.py"

echo Starting Frontend...
start "StyleSense Frontend" cmd /k "cd frontend && npm run dev"

echo App is starting! 
echo Backend will be at: http://127.0.0.1:8000
echo Frontend will be at: http://localhost:5173 (usually)
pause
