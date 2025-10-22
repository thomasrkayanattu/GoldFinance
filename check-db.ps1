# Check Database for Photos
$API_URL = "http://localhost:5000/api"

Write-Host "Checking database for photos..." -ForegroundColor Cyan
Write-Host ""

# Login as staff
$staffLoginBody = @{
    email = "staff@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $staffLoginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $staffLoginBody -ContentType "application/json"
    $staffToken = $staffLoginResponse.token
    Write-Host "Logged in as staff" -ForegroundColor Green
} catch {
    Write-Host "Login failed: $_" -ForegroundColor Red
    Write-Host "Make sure backend is running!" -ForegroundColor Yellow
    exit
}

# Fetch all loans
$staffHeaders = @{
    "Authorization" = "Bearer $staffToken"
}

try {
    $loans = Invoke-RestMethod -Uri "$API_URL/loans" -Method GET -Headers $staffHeaders
    Write-Host "Found $($loans.Count) loans" -ForegroundColor Green
    Write-Host ""
    
    if ($loans.Count -eq 0) {
        Write-Host "No loans in database!" -ForegroundColor Red
        Write-Host "Submit a loan as customer first" -ForegroundColor Yellow
        exit
    }
    
    $loansWithPhotos = 0
    
    foreach ($loan in $loans) {
        $hasPhotos = $loan.goldDetails.photos -and $loan.goldDetails.photos.Count -gt 0
        
        if ($hasPhotos) {
            $loansWithPhotos++
            Write-Host "Loan WITH photos:" -ForegroundColor Green
            Write-Host "  ID: $($loan._id)" -ForegroundColor Gray
            Write-Host "  Purpose: $($loan.purpose)" -ForegroundColor Gray
            Write-Host "  Photos: $($loan.goldDetails.photos.Count)" -ForegroundColor Green
            Write-Host ""
        }
    }
    
    Write-Host "Summary:" -ForegroundColor Cyan
    Write-Host "  Total loans: $($loans.Count)" -ForegroundColor White
    Write-Host "  Loans with photos: $loansWithPhotos" -ForegroundColor White
    Write-Host ""
    
    if ($loansWithPhotos -eq 0) {
        Write-Host "NO LOANS HAVE PHOTOS!" -ForegroundColor Red
        Write-Host ""
        Write-Host "This means:" -ForegroundColor Yellow
        Write-Host "  - All loans were submitted before photo fix" -ForegroundColor White
        Write-Host "  - OR photos are not being saved" -ForegroundColor White
        Write-Host ""
        Write-Host "Solution: Submit a NEW loan with photos" -ForegroundColor Cyan
    } else {
        Write-Host "PHOTOS FOUND!" -ForegroundColor Green
        Write-Host "View these loans in staff interface" -ForegroundColor White
    }
    
} catch {
    Write-Host "Failed to fetch loans: $_" -ForegroundColor Red
}
