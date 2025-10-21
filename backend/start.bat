@echo off
echo Activating virtual environment...
call .venv\Scripts\activate.bat

echo Installing/Updating dependencies...
pip install -r requirements.txt

echo.
echo Starting backend server...
echo Server will be available at: http://localhost:8000
echo Press Ctrl+C to stop the server
echo.

python main.py
