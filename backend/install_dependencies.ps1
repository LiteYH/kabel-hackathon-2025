# Installation script for new dependencies
Write-Host "Installing new dependencies for resume verification feature..." -ForegroundColor Green

# Activate virtual environment
if (Test-Path ".\venv\Scripts\Activate.ps1") {
    Write-Host "Activating virtual environment..." -ForegroundColor Yellow
    .\venv\Scripts\Activate.ps1
} else {
    Write-Host "Virtual environment not found. Please create it first with: python -m venv venv" -ForegroundColor Red
    exit 1
}

# Install new dependencies
Write-Host "Installing PyPDF2..." -ForegroundColor Yellow
pip install PyPDF2

Write-Host "Installing PyGithub..." -ForegroundColor Yellow
pip install PyGithub

Write-Host "`nAll dependencies installed successfully!" -ForegroundColor Green
Write-Host "You can now run the backend server." -ForegroundColor Green
