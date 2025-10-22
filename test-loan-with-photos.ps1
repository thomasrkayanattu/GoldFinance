# Test Loan Submission with Photos
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Test Loan Submission with Photos" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$API_URL = "http://localhost:5000/api"

# Step 1: Login as customer
Write-Host "Step 1: Logging in as customer..." -ForegroundColor Yellow
$loginBody = @{
    email = "customer@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.token
    Write-Host "Login successful" -ForegroundColor Green
    Write-Host "  Token: $($token.Substring(0, 20))..." -ForegroundColor Gray
} catch {
    Write-Host "Login failed: $_" -ForegroundColor Red
    exit
}

# Step 2: Create a small test image (1x1 pixel red PNG)
Write-Host "`nStep 2: Creating test image..." -ForegroundColor Yellow
$base64Image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=="
Write-Host "Test image created (1x1 red pixel)" -ForegroundColor Green
Write-Host "  Base64 length: $($base64Image.Length) characters" -ForegroundColor Gray

# Step 3: Submit loan with photos
Write-Host "`nStep 3: Submitting loan with photos..." -ForegroundColor Yellow
$loanBody = @{
    amount = 50000
    purpose = "Test Loan with Photos"
    collateralType = "gold"
    goldDetails = @{
        weightGrams = 50
        karat = 22
        description = "Test Gold Necklace"
        photos = @($base64Image, $base64Image)
    }
} | ConvertTo-Json -Depth 10

Write-Host "  Loan payload:" -ForegroundColor Gray
Write-Host "    Amount: Rs.50,000" -ForegroundColor Gray
Write-Host "    Description: Test Gold Necklace" -ForegroundColor Gray
Write-Host "    Photos: 2" -ForegroundColor Gray

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $loanResponse = Invoke-RestMethod -Uri "$API_URL/loans/submit" -Method POST -Body $loanBody -Headers $headers
    Write-Host "Loan submitted successfully!" -ForegroundColor Green
    Write-Host "  Loan ID: $($loanResponse._id)" -ForegroundColor Gray
    Write-Host "  Status: $($loanResponse.status)" -ForegroundColor Gray
    
    if ($loanResponse.goldDetails -and $loanResponse.goldDetails.photos) {
        $photoCount = $loanResponse.goldDetails.photos.Count
        Write-Host "  Photos saved: $photoCount" -ForegroundColor Green
        if ($loanResponse.goldDetails.photos[0] -and $loanResponse.goldDetails.photos[0].Length -gt 50) {
            Write-Host "  First photo preview: $($loanResponse.goldDetails.photos[0].Substring(0, 50))..." -ForegroundColor Gray
        }
    } else {
        Write-Host "  WARNING: No photos in response!" -ForegroundColor Red
    }
} catch {
    Write-Host "Loan submission failed: $_" -ForegroundColor Red
    Write-Host "  Error details: $($_.Exception.Message)" -ForegroundColor Red
    exit
}

# Step 4: Verify loan in database (fetch as staff)
Write-Host "`nStep 4: Verifying loan as staff..." -ForegroundColor Yellow
$staffLoginBody = @{
    email = "staff@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $staffLoginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $staffLoginBody -ContentType "application/json"
    $staffToken = $staffLoginResponse.token
    Write-Host "Staff login successful" -ForegroundColor Green
} catch {
    Write-Host "Staff login failed: $_" -ForegroundColor Red
    exit
}

$staffHeaders = @{
    "Authorization" = "Bearer $staffToken"
}

try {
    $loans = Invoke-RestMethod -Uri "$API_URL/loans" -Method GET -Headers $staffHeaders
    Write-Host "Fetched loans as staff" -ForegroundColor Green
    Write-Host "  Total loans: $($loans.Count)" -ForegroundColor Gray
    
    $testLoan = $loans | Where-Object { $_.purpose -eq "Test Loan with Photos" } | Select-Object -First 1
    
    if ($testLoan) {
        Write-Host "`nFound test loan!" -ForegroundColor Green
        Write-Host "  Loan ID: $($testLoan._id)" -ForegroundColor Gray
        Write-Host "  Description: $($testLoan.goldDetails.description)" -ForegroundColor Gray
        Write-Host "  Weight: $($testLoan.goldDetails.weightGrams)g" -ForegroundColor Gray
        Write-Host "  Purity: $($testLoan.goldDetails.karat)K" -ForegroundColor Gray
        
        if ($testLoan.goldDetails -and $testLoan.goldDetails.photos) {
            $photoCount = $testLoan.goldDetails.photos.Count
            Write-Host "  Photos: $photoCount" -ForegroundColor Green
            if ($testLoan.goldDetails.photos[0] -and $testLoan.goldDetails.photos[0].Length -gt 50) {
                Write-Host "  First photo preview: $($testLoan.goldDetails.photos[0].Substring(0, 50))..." -ForegroundColor Gray
            }
            Write-Host "`nSUCCESS! Photos are in the database!" -ForegroundColor Green
        } else {
            Write-Host "  Photos: 0" -ForegroundColor Red
            Write-Host "`nFAILED! Photos NOT in database!" -ForegroundColor Red
        }
    } else {
        Write-Host "`nTest loan not found in database" -ForegroundColor Red
    }
} catch {
    Write-Host "Failed to fetch loans: $_" -ForegroundColor Red
}

Write-Host "`n==================================================" -ForegroundColor Cyan
Write-Host "  Test Complete" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Login as staff in the browser" -ForegroundColor White
Write-Host "2. Go to Loan Approval page" -ForegroundColor White
Write-Host "3. Look for loan: 'Test Loan with Photos'" -ForegroundColor White
Write-Host "4. Click 'Review & Approve'" -ForegroundColor White
Write-Host "5. Check if photos appear" -ForegroundColor White
Write-Host ""
