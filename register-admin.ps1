Write-Host "Registering Admin Account..." -ForegroundColor Cyan
Write-Host ""

$adminBody = '{"email":"admin@gmail.com","password":"admin123","name":"System Admin","phone":"0000000000","role":"admin"}'

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Headers @{"Content-Type"="application/json"} -Body $adminBody
    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "Admin account created successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Login Credentials:" -ForegroundColor Cyan
    Write-Host "  Email: admin@gmail.com"
    Write-Host "  Password: admin123"
    Write-Host "  Role: $($data.user.role)"
    Write-Host ""
    Write-Host "You can now login at http://localhost:5173" -ForegroundColor Yellow
    Write-Host ""
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    if ($errorResponse.message -like "*already exists*") {
        Write-Host "Admin account already exists!" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Login with:" -ForegroundColor Cyan
        Write-Host "  Email: admin@gmail.com"
        Write-Host "  Password: admin123"
        Write-Host ""
    } else {
        Write-Host "Error: $($errorResponse.message)" -ForegroundColor Red
    }
}
