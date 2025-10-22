Write-Host "Creating Admin Account..." -ForegroundColor Cyan

$adminBody = '{"email":"admin@gmail.com","password":"admin123","name":"System Admin","phone":"0000000000","role":"admin"}'

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Headers @{"Content-Type"="application/json"} -Body $adminBody
    Write-Host "Admin account created successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Login Credentials:" -ForegroundColor Cyan
    Write-Host "  Email: admin@gmail.com"
    Write-Host "  Password: admin123"
    Write-Host ""
} catch {
    Write-Host "Admin account already exists or error occurred" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "If account exists, you can login with:" -ForegroundColor Cyan
    Write-Host "  Email: admin@gmail.com"
    Write-Host "  Password: admin123"
    Write-Host ""
}
