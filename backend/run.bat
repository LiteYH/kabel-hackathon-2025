@echo off
echo ================================================
echo    Starting Backend Server (with venv)
echo ================================================
echo.

cd /d "%~dp0"
call .venv\Scripts\activate.bat

echo Starting server at http://localhost:8000
echo Press Ctrl+C to stop
echo.

python main.py
