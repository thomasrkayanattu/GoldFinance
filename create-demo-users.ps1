Write-Host "Creating demo users..." -ForegroundColor Cyan

Write-Host "1. Creating Customer account..." -ForegroundColor Yellow
$customerBody = '{"email":"customer@goldfinance.com","password":"demo123","name":"Demo Customer","phone":"9876543210","role":"customer"}'

try {
    Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Headers @{"Content-Type"="application/json"} -Body $customerBody | Out-Null
    Write-Host "Customer account created successfully" -ForegroundColor Green
} catch {
    Write-Host "Customer account already exists or error occurred" -ForegroundColor Yellow
}

Write-Host "2. Creating Staff account..." -ForegroundColor Yellow
$staffBody = '{"email":"staff@goldfinance.com","password":"demo123","name":"Demo Staff","phone":"9876543211","role":"staff"}'

try {
    Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Headers @{"Content-Type"="application/json"} -Body $staffBody | Out-Null
    Write-Host "Staff account created successfully" -ForegroundColor Green
} catch {
    Write-Host "Staff account already exists or error occurred" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Demo accounts ready!" -ForegroundColor Green
Write-Host "You can now login with:" -ForegroundColor Cyan
Write-Host "  Customer: customer@goldfinance.com / demo123"
Write-Host "  Staff: staff@goldfinance.com / demo123"
Write-Host ""
