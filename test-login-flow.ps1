Write-Host "Testing Login Flow..." -ForegroundColor Cyan
Write-Host ""

# Test 1: Backend API
Write-Host "1. Testing Backend API..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -Headers @{"Content-Type"="application/json"} `
        -Body '{"email":"customer@goldfinance.com","password":"demo123"}'
    
    $data = $response.Content | ConvertFrom-Json
    Write-Host "   Backend API: OK" -ForegroundColor Green
    Write-Host "   Token received: $($data.token.Substring(0,20))..." -ForegroundColor Gray
    Write-Host "   User: $($data.user.name) ($($data.user.role))" -ForegroundColor Gray
} catch {
    Write-Host "   Backend API: FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 2: Frontend
Write-Host "2. Testing Frontend..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing
    Write-Host "   Frontend: OK (Status $($response.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "   Frontend: FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "- Backend: http://localhost:5000"
Write-Host "- Frontend: http://localhost:5173"
Write-Host "- Login with: customer@goldfinance.com / demo123"
Write-Host ""
Write-Host "If login still doesn't work, please check browser console (F12) for errors." -ForegroundColor Yellow
Write-Host ""
