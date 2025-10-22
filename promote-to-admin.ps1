Write-Host "Promoting user to Admin role..." -ForegroundColor Cyan
Write-Host ""

$promoteBody = '{"email":"admin@gmail.com","secretKey":"promote-admin-2024"}'

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/promote-admin" -Method POST -Headers @{"Content-Type"="application/json"} -Body $promoteBody
    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "User promoted to admin successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Admin Details:" -ForegroundColor Cyan
    Write-Host "  Email: $($data.user.email)"
    Write-Host "  Name: $($data.user.name)"
    Write-Host "  Role: $($data.user.role)"
    Write-Host ""
    Write-Host "Login Credentials:" -ForegroundColor Yellow
    Write-Host "  Email: admin@gmail.com"
    Write-Host "  Password: admin123"
    Write-Host ""
    Write-Host "You can now login at http://localhost:5173" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "Error promoting user:" -ForegroundColor Red
    Write-Host $_.Exception.Message
    Write-Host ""
}
