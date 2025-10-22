# Start GoldFinance Backend Server
Write-Host "Starting GoldFinance Backend Server..." -ForegroundColor Green
Write-Host "=======================================" -ForegroundColor Green
Write-Host ""

# Check if backend directory exists
if (-not (Test-Path "backend")) {
    Write-Host "Error: backend directory not found!" -ForegroundColor Red
    Write-Host "Please run this script from the project root directory." -ForegroundColor Yellow
    exit
}

# Check if node_modules exists
if (-not (Test-Path "backend\node_modules")) {
    Write-Host "Installing backend dependencies..." -ForegroundColor Yellow
    Set-Location backend
    npm install
    Set-Location ..
    Write-Host ""
}

# Check for .env file
if (-not (Test-Path "backend\.env")) {
    Write-Host "Warning: .env file not found in backend directory!" -ForegroundColor Yellow
    Write-Host "Creating a template .env file..." -ForegroundColor Yellow
    
    $envContent = @"
PORT=5000
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/golddb
JWT_SECRET=your-secret-key-change-in-production
"@
    
    Set-Content -Path "backend\.env" -Value $envContent
    
    Write-Host ""
    Write-Host "IMPORTANT: Please edit backend\.env and add your MongoDB connection string!" -ForegroundColor Red
    Write-Host "Press any key to continue after updating .env file..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

Write-Host ""
Write-Host "Starting backend server..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

Set-Location backend
npm run dev
