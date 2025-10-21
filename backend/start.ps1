# Activate virtual environment and start the backend server
$BackendPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $BackendPath

Write-Host "Activating virtual environment..." -ForegroundColor Green
& "$BackendPath\.venv\Scripts\Activate.ps1"

Write-Host "`nStarting backend server..." -ForegroundColor Green
Write-Host "Server will be available at: http://localhost:8000" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the server`n" -ForegroundColor Yellow

python main.py
