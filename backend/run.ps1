# Quick Run Script - Always uses venv
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   Starting Backend Server (with venv)" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Use full path to python in venv
$PythonPath = Join-Path $ScriptDir ".venv\Scripts\python.exe"
$MainPath = Join-Path $ScriptDir "main.py"

if (-not (Test-Path $PythonPath)) {
    Write-Host "ERROR: Virtual environment not found!" -ForegroundColor Red
    Write-Host "Run: .\setup.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host "Using Python: $PythonPath" -ForegroundColor Green
Write-Host "Starting server at: http://localhost:8000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host ""

& $PythonPath $MainPath
