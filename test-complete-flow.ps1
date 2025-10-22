# Complete End-to-End Photo Flow Test
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Complete Photo Flow Test" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "This will test the COMPLETE flow from customer to staff" -ForegroundColor Yellow
Write-Host ""

$API_URL = "http://localhost:5000/api"

# Step 1: Login as customer
Write-Host "Step 1: Customer Login" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Gray
$loginBody = @{
    email = "customer@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $customerToken = $loginResponse.token
    Write-Host "✓ Customer logged in" -ForegroundColor Green
    Write-Host "  Customer ID: $($loginResponse.user.id)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Customer login failed: $_" -ForegroundColor Red
    exit
}

# Step 2: Create test images (small base64 images)
Write-Host ""
Write-Host "Step 2: Creating Test Photos" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Gray
$photo1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='
$photo2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAEBgIApD5fRAAAAABJRU5ErkJggg=='

Write-Host "✓ Created 2 test photos (1x1 pixels)" -ForegroundColor Green
Write-Host "  Photo 1 length: $($photo1.Length) chars" -ForegroundColor Gray
Write-Host "  Photo 2 length: $($photo2.Length) chars" -ForegroundColor Gray
Write-Host "  Photo 1 starts with: $($photo1.Substring(0, 30))..." -ForegroundColor Gray

# Step 3: Submit loan with photos
Write-Host ""
Write-Host "Step 3: Submitting Loan with Photos" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Gray

$timestamp = Get-Date -Format "HH:mm:ss"
$loanBody = @{
    amount = 75000
    purpose = "PHOTO TEST $timestamp"
    collateralType = "gold"
    goldDetails = @{
        weightGrams = 45
        karat = 22
        description = "Test Gold Item - Photo Flow Test $timestamp"
        photos = @($photo1, $photo2)
    }
} | ConvertTo-Json -Depth 10

Write-Host "Loan payload:" -ForegroundColor Gray
Write-Host "  Amount: ₹75,000" -ForegroundColor Gray
Write-Host "  Description: Test Gold Item - Photo Flow Test $timestamp" -ForegroundColor Gray
Write-Host "  Photos in payload: 2" -ForegroundColor Gray

$customerHeaders = @{
    "Authorization" = "Bearer $customerToken"
    "Content-Type" = "application/json"
}

try {
    Write-Host ""
    Write-Host "Sending POST request to /api/loans/submit..." -ForegroundColor Gray
    $loanResponse = Invoke-RestMethod -Uri "$API_URL/loans/submit" -Method POST -Body $loanBody -Headers $customerHeaders
    
    Write-Host "✓ Loan submitted successfully!" -ForegroundColor Green
    $loanId = $loanResponse._id
    Write-Host "  Loan ID: $loanId" -ForegroundColor Gray
    Write-Host "  Status: $($loanResponse.status)" -ForegroundColor Gray
    
    # Check response
    Write-Host ""
    Write-Host "Checking response from backend:" -ForegroundColor Yellow
    if ($loanResponse.goldDetails) {
        Write-Host "  ✓ goldDetails exists in response" -ForegroundColor Green
        Write-Host "    Description: $($loanResponse.goldDetails.description)" -ForegroundColor Gray
        Write-Host "    Weight: $($loanResponse.goldDetails.weightGrams)g" -ForegroundColor Gray
        Write-Host "    Karat: $($loanResponse.goldDetails.karat)K" -ForegroundColor Gray
        
        if ($loanResponse.goldDetails.photos) {
            Write-Host "    ✓ photos field exists" -ForegroundColor Green
            Write-Host "      Photo count: $($loanResponse.goldDetails.photos.Count)" -ForegroundColor Green
            if ($loanResponse.goldDetails.photos.Count -gt 0) {
                Write-Host "      First photo length: $($loanResponse.goldDetails.photos[0].Length) chars" -ForegroundColor Green
                Write-Host "      First photo preview: $($loanResponse.goldDetails.photos[0].Substring(0, 50))..." -ForegroundColor Gray
            } else {
                Write-Host "      ⚠ photos array is EMPTY!" -ForegroundColor Red
            }
        } else {
            Write-Host "    ✗ photos field MISSING in response!" -ForegroundColor Red
        }
    } else {
        Write-Host "  ✗ goldDetails MISSING in response!" -ForegroundColor Red
    }
    
} catch {
    Write-Host "✗ Loan submission failed!" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Check backend console for errors!" -ForegroundColor Yellow
    exit
}

# Step 4: Wait a moment for database to sync
Write-Host ""
Write-Host "Waiting 2 seconds for database sync..." -ForegroundColor Gray
Start-Sleep -Seconds 2

# Step 5: Login as staff
Write-Host ""
Write-Host "Step 4: Staff Login" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Gray
$staffLoginBody = @{
    email = "staff@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $staffLoginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $staffLoginBody -ContentType "application/json"
    $staffToken = $staffLoginResponse.token
    Write-Host "✓ Staff logged in" -ForegroundColor Green
} catch {
    Write-Host "✗ Staff login failed: $_" -ForegroundColor Red
    exit
}

# Step 6: Fetch the loan as staff
Write-Host ""
Write-Host "Step 5: Staff Fetching Loan" -ForegroundColor Cyan
Write-Host "----------------------------------------" -ForegroundColor Gray

$staffHeaders = @{
    "Authorization" = "Bearer $staffToken"
}

try {
    Write-Host "Fetching loan ID: $loanId" -ForegroundColor Gray
    $loans = Invoke-RestMethod -Uri "$API_URL/loans" -Method GET -Headers $staffHeaders
    
    $testLoan = $loans | Where-Object { $_._id -eq $loanId } | Select-Object -First 1
    
    if ($testLoan) {
        Write-Host "✓ Found the test loan!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Loan details retrieved by staff:" -ForegroundColor Yellow
        Write-Host "  ID: $($testLoan._id)" -ForegroundColor Gray
        Write-Host "  Amount: ₹$($testLoan.amount)" -ForegroundColor Gray
        Write-Host "  Purpose: $($testLoan.purpose)" -ForegroundColor Gray
        Write-Host "  Status: $($testLoan.status)" -ForegroundColor Gray
        
        if ($testLoan.goldDetails) {
            Write-Host "  ✓ goldDetails exists" -ForegroundColor Green
            Write-Host "    Description: $($testLoan.goldDetails.description)" -ForegroundColor Gray
            Write-Host "    Weight: $($testLoan.goldDetails.weightGrams)g" -ForegroundColor Gray
            Write-Host "    Karat: $($testLoan.goldDetails.karat)K" -ForegroundColor Gray
            
            if ($testLoan.goldDetails.photos) {
                if ($testLoan.goldDetails.photos.Count -gt 0) {
                    Write-Host "    ✓ photos: $($testLoan.goldDetails.photos.Count)" -ForegroundColor Green
                    Write-Host "      First photo length: $($testLoan.goldDetails.photos[0].Length) chars" -ForegroundColor Green
                    Write-Host "      First photo preview: $($testLoan.goldDetails.photos[0].Substring(0, 50))..." -ForegroundColor Gray
                    
                    Write-Host ""
                    Write-Host "==================================================" -ForegroundColor Green
                    Write-Host "  ✓✓✓ SUCCESS! PHOTOS ARE IN DATABASE!" -ForegroundColor Green
                    Write-Host "==================================================" -ForegroundColor Green
                    Write-Host ""
                    Write-Host "The complete flow is working:" -ForegroundColor Green
                    Write-Host "  ✓ Customer submitted loan with photos" -ForegroundColor Green
                    Write-Host "  ✓ Backend received photos" -ForegroundColor Green
                    Write-Host "  ✓ Database saved photos" -ForegroundColor Green
                    Write-Host "  ✓ Staff can retrieve photos" -ForegroundColor Green
                    Write-Host ""
                    Write-Host "Next step:" -ForegroundColor Cyan
                    Write-Host "  1. Login as staff in browser" -ForegroundColor White
                    Write-Host "  2. Go to Loan Approval or Gold Verification" -ForegroundColor White
                    Write-Host "  3. Look for loan: '$($testLoan.purpose)'" -ForegroundColor White
                    Write-Host "  4. Photos should display!" -ForegroundColor White
                    Write-Host ""
                    
                } else {
                    Write-Host "    ✗ photos array is EMPTY!" -ForegroundColor Red
                    Write-Host ""
                    Write-Host "==================================================" -ForegroundColor Red
                    Write-Host "  ✗ PHOTOS NOT SAVED TO DATABASE!" -ForegroundColor Red
                    Write-Host "==================================================" -ForegroundColor Red
                    Write-Host ""
                    Write-Host "Backend received the request but photos array is empty." -ForegroundColor Yellow
                    Write-Host "Check backend console for:" -ForegroundColor Yellow
                    Write-Host "  📥 Received loan submission:" -ForegroundColor Gray
                    Write-Host "  photoCount: 0 or 2?" -ForegroundColor Gray
                    Write-Host ""
                }
            } else {
                Write-Host "    ✗ photos field doesn't exist!" -ForegroundColor Red
                Write-Host ""
                Write-Host "==================================================" -ForegroundColor Red
                Write-Host "  ✗ PHOTOS FIELD MISSING!" -ForegroundColor Red
                Write-Host "==================================================" -ForegroundColor Red
                Write-Host ""
            }
        } else {
            Write-Host "  ✗ goldDetails doesn't exist!" -ForegroundColor Red
            Write-Host ""
            Write-Host "==================================================" -ForegroundColor Red
            Write-Host "  ✗ GOLD DETAILS MISSING!" -ForegroundColor Red
            Write-Host "==================================================" -ForegroundColor Red
            Write-Host ""
        }
    } else {
        Write-Host "✗ Test loan not found!" -ForegroundColor Red
        Write-Host "  Searched for ID: $loanId" -ForegroundColor Gray
        Write-Host "  Total loans found: $($loans.Count)" -ForegroundColor Gray
    }
    
} catch {
    Write-Host "✗ Failed to fetch loan: $_" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Test Complete" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Check backend console for these messages:" -ForegroundColor Yellow
Write-Host "  📥 Received loan submission:" -ForegroundColor Gray
Write-Host "  photoCount: 2" -ForegroundColor Gray
Write-Host "  💾 Saved loan to database:" -ForegroundColor Gray
Write-Host "  Photo count in saved loan: 2" -ForegroundColor Gray
Write-Host ""
