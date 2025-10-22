# Start Backend and Frontend Servers
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Starting Backend and Frontend" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is running
Write-Host "Checking MongoDB..." -ForegroundColor Yellow
try {
    $mongoTest = Test-NetConnection -ComputerName localhost -Port 27017 -WarningAction SilentlyContinue
    if ($mongoTest.TcpTestSucceeded) {
        Write-Host "✓ MongoDB is running on port 27017" -ForegroundColor Green
    } else {
        Write-Host "✗ MongoDB is NOT running!" -ForegroundColor Red
        Write-Host "  Please start MongoDB first" -ForegroundColor Yellow
        exit
    }
} catch {
    Write-Host "⚠ Could not check MongoDB status" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Starting servers..." -ForegroundColor Yellow
Write-Host ""
Write-Host "IMPORTANT:" -ForegroundColor Red
Write-Host "  1. Backend will start in THIS window" -ForegroundColor White
Write-Host "  2. Frontend will start in a NEW window" -ForegroundColor White
Write-Host "  3. Keep BOTH windows open" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# Start frontend in a new window
Write-Host ""
Write-Host "Starting frontend in new window..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; Write-Host 'Starting Frontend...' -ForegroundColor Cyan; npm run dev"

Write-Host "✓ Frontend starting in new window" -ForegroundColor Green
Write-Host ""

# Wait a moment
Start-Sleep -Seconds 2

# Start backend in this window
Write-Host "Starting backend in this window..." -ForegroundColor Yellow
Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  BACKEND CONSOLE" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

cd backend
npm run dev
