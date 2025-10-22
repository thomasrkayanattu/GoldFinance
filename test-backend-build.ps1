Write-Host "Testing backend TypeScript compilation..." -ForegroundColor Cyan

Set-Location "C:\Users\thomas robin\Desktop\project\backend"

Write-Host "`nRunning TypeScript compiler..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Backend compiled successfully!" -ForegroundColor Green
    Write-Host "`nYou can now restart the backend server with:" -ForegroundColor Cyan
    Write-Host "  cd backend" -ForegroundColor White
    Write-Host "  npm start" -ForegroundColor White
} else {
    Write-Host "`n❌ Backend compilation failed!" -ForegroundColor Red
    Write-Host "Please check the errors above." -ForegroundColor Yellow
}
