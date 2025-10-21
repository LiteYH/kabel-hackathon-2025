# Quick Start - Both Frontend and Backend
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "   Kabel Hackathon - Resume Analysis Dashboard" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if we have API key
$envPath = ".\backend\.env"
if (Test-Path $envPath) {
    $envContent = Get-Content $envPath -Raw
    if ($envContent -match "GOOGLE_GEMINI_API_KEY=\s*$" -or $envContent -notmatch "GOOGLE_GEMINI_API_KEY=") {
        Write-Host "⚠️  WARNING: Google Gemini API Key not set!" -ForegroundColor Yellow
        Write-Host "Please add your API key to backend\.env file" -ForegroundColor Yellow
        Write-Host "Get your key from: https://makersuite.google.com/app/apikey" -ForegroundColor Yellow
        Write-Host ""
    }
}

Write-Host "Starting Backend Server..." -ForegroundColor Green
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PWD\backend'; .\.venv\Scripts\Activate.ps1; python main.py"

Write-Host "Waiting for backend to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "Starting Frontend Server..." -ForegroundColor Green
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$PWD\frontend'; pnpm dev"

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "✅ Servers are starting in separate windows!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend:  http://localhost:8000" -ForegroundColor White
Write-Host "Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "Profile:  http://localhost:3000/profile" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to close this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
