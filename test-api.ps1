# Test Registration API
Write-Host "Testing GoldFinance Registration API" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

# Test 1: Health Check
Write-Host "1. Testing Backend Health..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing
    Write-Host "   ✓ Backend is running!" -ForegroundColor Green
    Write-Host "   Response: $($health.Content)" -ForegroundColor Cyan
} catch {
    Write-Host "   ✗ Backend is NOT running!" -ForegroundColor Red
    Write-Host "   Please start backend: cd backend && npm run dev" -ForegroundColor Yellow
    exit
}

Write-Host ""

# Test 2: Registration
Write-Host "2. Testing Registration Endpoint..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$testEmail = "test$timestamp@example.com"

$body = @{
    name = "Test User"
    email = $testEmail
    phone = "+91 9876543210"
    password = "password123"
    role = "customer"
} | ConvertTo-Json

Write-Host "   Registering user: $testEmail" -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" `
        -Method POST `
        -Body $body `
        -ContentType "application/json" `
        -UseBasicParsing
    
    $result = $response.Content | ConvertFrom-Json
    
    Write-Host "   ✓ Registration successful!" -ForegroundColor Green
    Write-Host "   User ID: $($result.user.id)" -ForegroundColor Cyan
    Write-Host "   Email: $($result.user.email)" -ForegroundColor Cyan
    Write-Host "   Role: $($result.user.role)" -ForegroundColor Cyan
    Write-Host "   Token: $($result.token.Substring(0, 50))..." -ForegroundColor Cyan
} catch {
    Write-Host "   ✗ Registration failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errorBody = $reader.ReadToEnd()
        Write-Host "   Response: $errorBody" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "Test Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Open browser: http://localhost:5173/register" -ForegroundColor White
Write-Host "2. Fill in the registration form" -ForegroundColor White
Write-Host "3. Click 'Create Account'" -ForegroundColor White
Write-Host ""
Write-Host "If registration fails in browser:" -ForegroundColor Yellow
Write-Host "- Press F12 to open Developer Tools" -ForegroundColor White
Write-Host "- Check Console tab for errors" -ForegroundColor White
Write-Host "- Check Network tab for failed requests" -ForegroundColor White
