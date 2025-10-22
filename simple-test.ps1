# Simple Photo Test
$API_URL = "http://localhost:5000/api"

Write-Host "Testing photo upload..." -ForegroundColor Cyan
Write-Host ""

# Login as customer
Write-Host "1. Logging in as customer..." -ForegroundColor Yellow
$loginBody = @{
    email = "customer@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.token
    Write-Host "   SUCCESS - Customer logged in" -ForegroundColor Green
} catch {
    Write-Host "   FAILED - Cannot login: $_" -ForegroundColor Red
    Write-Host "   Make sure backend is running!" -ForegroundColor Yellow
    exit
}

# Create small test image
Write-Host ""
Write-Host "2. Creating test photo..." -ForegroundColor Yellow
$photo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='
Write-Host "   SUCCESS - Photo created" -ForegroundColor Green

# Submit loan with photo
Write-Host ""
Write-Host "3. Submitting loan with photo..." -ForegroundColor Yellow
$loanBody = @{
    amount = 50000
    purpose = "TEST - Photo Upload $(Get-Date -Format 'HH:mm:ss')"
    collateralType = "gold"
    goldDetails = @{
        weightGrams = 50
        karat = 22
        description = "Test Gold - Photo Test"
        photos = @($photo, $photo)
    }
} | ConvertTo-Json -Depth 10

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $loanResponse = Invoke-RestMethod -Uri "$API_URL/loans/submit" -Method POST -Body $loanBody -Headers $headers
    Write-Host "   SUCCESS - Loan submitted!" -ForegroundColor Green
    $loanId = $loanResponse._id
    Write-Host "   Loan ID: $loanId" -ForegroundColor Gray
    
    if ($loanResponse.goldDetails.photos -and $loanResponse.goldDetails.photos.Count -gt 0) {
        Write-Host "   Photos in response: $($loanResponse.goldDetails.photos.Count)" -ForegroundColor Green
    } else {
        Write-Host "   WARNING: No photos in response" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   FAILED - Cannot submit loan: $_" -ForegroundColor Red
    exit
}

# Login as staff
Write-Host ""
Write-Host "4. Logging in as staff..." -ForegroundColor Yellow
$staffLoginBody = @{
    email = "staff@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $staffLoginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $staffLoginBody -ContentType "application/json"
    $staffToken = $staffLoginResponse.token
    Write-Host "   SUCCESS - Staff logged in" -ForegroundColor Green
} catch {
    Write-Host "   FAILED - Cannot login as staff: $_" -ForegroundColor Red
    exit
}

# Fetch loan as staff
Write-Host ""
Write-Host "5. Fetching loan as staff..." -ForegroundColor Yellow
$staffHeaders = @{
    "Authorization" = "Bearer $staffToken"
}

try {
    $loans = Invoke-RestMethod -Uri "$API_URL/loans" -Method GET -Headers $staffHeaders
    $testLoan = $loans | Where-Object { $_._id -eq $loanId } | Select-Object -First 1
    
    if ($testLoan) {
        Write-Host "   SUCCESS - Found the loan!" -ForegroundColor Green
        
        if ($testLoan.goldDetails.photos -and $testLoan.goldDetails.photos.Count -gt 0) {
            Write-Host "   Photos in database: $($testLoan.goldDetails.photos.Count)" -ForegroundColor Green
            Write-Host ""
            Write-Host "========================================" -ForegroundColor Green
            Write-Host "  SUCCESS! PHOTOS ARE WORKING!" -ForegroundColor Green
            Write-Host "========================================" -ForegroundColor Green
            Write-Host ""
            Write-Host "Now view in browser:" -ForegroundColor Cyan
            Write-Host "  1. Login as staff" -ForegroundColor White
            Write-Host "  2. Go to Loan Approval" -ForegroundColor White
            Write-Host "  3. Look for: $($testLoan.purpose)" -ForegroundColor White
            Write-Host "  4. Photos will display!" -ForegroundColor White
        } else {
            Write-Host "   FAILED - No photos in database!" -ForegroundColor Red
            Write-Host "   Check backend console for errors" -ForegroundColor Yellow
        }
    } else {
        Write-Host "   FAILED - Loan not found" -ForegroundColor Red
    }
} catch {
    Write-Host "   FAILED - Cannot fetch loans: $_" -ForegroundColor Red
}

Write-Host ""
