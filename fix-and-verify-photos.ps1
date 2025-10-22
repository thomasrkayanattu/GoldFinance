# Complete Photo Fix Verification and Test
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Photo Upload Fix Verification" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# Step 1: Verify all files have the fixes
Write-Host "Step 1: Verifying code fixes..." -ForegroundColor Yellow
Write-Host ""

# Check GoldUpload has fileToBase64
Write-Host "  Checking GoldUpload.tsx..." -ForegroundColor Gray
$hasFileToBase64 = Select-String -Path "src\components\Customer\GoldUpload.tsx" -Pattern "fileToBase64" -Quiet
if ($hasFileToBase64) {
    Write-Host "  ✓ fileToBase64 function exists" -ForegroundColor Green
} else {
    Write-Host "  ✗ fileToBase64 function MISSING!" -ForegroundColor Red
    Write-Host "    Fix: GoldUpload.tsx needs fileToBase64 function" -ForegroundColor Yellow
    $allGood = $false
}

# Check Dashboard submits to API
Write-Host "  Checking Dashboard.tsx..." -ForegroundColor Gray
$hasLoanSubmit = Select-String -Path "src\components\Customer\Dashboard.tsx" -Pattern "loans/submit" -Quiet
if ($hasLoanSubmit) {
    Write-Host "  ✓ API submission exists" -ForegroundColor Green
} else {
    Write-Host "  ✗ API submission MISSING!" -ForegroundColor Red
    Write-Host "    Fix: Dashboard needs to POST to /api/loans/submit" -ForegroundColor Yellow
    $allGood = $false
}

# Check Dashboard has debugging
$hasDebugLog = Select-String -Path "src\components\Customer\Dashboard.tsx" -Pattern "📦 Received data" -Quiet
if ($hasDebugLog) {
    Write-Host "  ✓ Debug logging added" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Debug logging not found (optional)" -ForegroundColor Yellow
}

# Check backend has debugging
Write-Host "  Checking backend loan controller..." -ForegroundColor Gray
$hasBackendLog = Select-String -Path "backend\src\controllers\loan.controller.ts" -Pattern "📥 Received loan submission" -Quiet
if ($hasBackendLog) {
    Write-Host "  ✓ Backend debug logging added" -ForegroundColor Green
} else {
    Write-Host "  ⚠ Backend debug logging not found (optional)" -ForegroundColor Yellow
}

Write-Host ""

if (-not $allGood) {
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host "  ✗ CODE FIXES INCOMPLETE!" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please ensure all files are saved correctly." -ForegroundColor Yellow
    Write-Host "Some required fixes are missing." -ForegroundColor Yellow
    Write-Host ""
    exit
}

Write-Host "==================================================" -ForegroundColor Green
Write-Host "  ✓ All code fixes verified!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host ""

# Step 2: Test backend with actual photo submission
Write-Host "Step 2: Testing backend API..." -ForegroundColor Yellow
Write-Host ""

$API_URL = "http://localhost:5000/api"

# Login as customer
Write-Host "  Logging in as customer..." -ForegroundColor Gray
$loginBody = @{
    email = "customer@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.token
    Write-Host "  ✓ Customer login successful" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Customer login failed: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Make sure:" -ForegroundColor Yellow
    Write-Host "  1. Backend is running (npm run dev in backend folder)" -ForegroundColor White
    Write-Host "  2. Customer account exists (email: customer@example.com)" -ForegroundColor White
    Write-Host ""
    exit
}

# Create test image (small 1x1 pixel)
$base64Image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=="

# Submit loan with photos
Write-Host "  Submitting test loan with 2 photos..." -ForegroundColor Gray
$loanBody = @{
    amount = 50000
    purpose = "TEST LOAN - Photo Verification $(Get-Date -Format 'HH:mm:ss')"
    collateralType = "gold"
    goldDetails = @{
        weightGrams = 50
        karat = 22
        description = "Test Gold Necklace - Photo Test"
        photos = @($base64Image, $base64Image)
    }
} | ConvertTo-Json -Depth 10

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $loanResponse = Invoke-RestMethod -Uri "$API_URL/loans/submit" -Method POST -Body $loanBody -Headers $headers
    Write-Host "  ✓ Loan submitted successfully!" -ForegroundColor Green
    $loanId = $loanResponse._id
    Write-Host "    Loan ID: $loanId" -ForegroundColor Gray
    
    if ($loanResponse.goldDetails.photos -and $loanResponse.goldDetails.photos.Count -gt 0) {
        Write-Host "    Photos in response: $($loanResponse.goldDetails.photos.Count)" -ForegroundColor Green
    } else {
        Write-Host "    ⚠ No photos in response (might still be in DB)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ✗ Loan submission failed: $_" -ForegroundColor Red
    Write-Host "    Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Check backend console for error details" -ForegroundColor Yellow
    exit
}

Write-Host ""

# Step 3: Verify as staff
Write-Host "Step 3: Verifying as staff..." -ForegroundColor Yellow
Write-Host ""

# Login as staff
Write-Host "  Logging in as staff..." -ForegroundColor Gray
$staffLoginBody = @{
    email = "staff@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $staffLoginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $staffLoginBody -ContentType "application/json"
    $staffToken = $staffLoginResponse.token
    Write-Host "  ✓ Staff login successful" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Staff login failed: $_" -ForegroundColor Red
    exit
}

# Fetch loans
Write-Host "  Fetching loans..." -ForegroundColor Gray
$staffHeaders = @{
    "Authorization" = "Bearer $staffToken"
}

try {
    $loans = Invoke-RestMethod -Uri "$API_URL/loans" -Method GET -Headers $staffHeaders
    Write-Host "  ✓ Fetched $($loans.Count) total loans" -ForegroundColor Green
    
    # Find our test loan
    $testLoan = $loans | Where-Object { $_._id -eq $loanId } | Select-Object -First 1
    
    if ($testLoan) {
        Write-Host ""
        Write-Host "  ✓ Found test loan!" -ForegroundColor Green
        Write-Host "    Description: $($testLoan.goldDetails.description)" -ForegroundColor Gray
        
        if ($testLoan.goldDetails.photos -and $testLoan.goldDetails.photos.Count -gt 0) {
            Write-Host "    Photos: $($testLoan.goldDetails.photos.Count)" -ForegroundColor Green
            Write-Host ""
            Write-Host "==================================================" -ForegroundColor Green
            Write-Host "  ✓✓✓ SUCCESS! PHOTOS ARE WORKING!" -ForegroundColor Green
            Write-Host "==================================================" -ForegroundColor Green
            Write-Host ""
            Write-Host "Photos are being:" -ForegroundColor Green
            Write-Host "  ✓ Converted to base64" -ForegroundColor Green
            Write-Host "  ✓ Sent to backend" -ForegroundColor Green
            Write-Host "  ✓ Saved to database" -ForegroundColor Green
            Write-Host "  ✓ Retrieved by staff" -ForegroundColor Green
            Write-Host ""
        } else {
            Write-Host "    Photos: 0" -ForegroundColor Red
            Write-Host ""
            Write-Host "==================================================" -ForegroundColor Red
            Write-Host "  ✗ PHOTOS NOT IN DATABASE!" -ForegroundColor Red
            Write-Host "==================================================" -ForegroundColor Red
            Write-Host ""
            Write-Host "Backend received the request but didn't save photos." -ForegroundColor Yellow
            Write-Host "Check backend console for error messages." -ForegroundColor Yellow
            Write-Host ""
        }
    } else {
        Write-Host "  ✗ Test loan not found" -ForegroundColor Red
    }
} catch {
    Write-Host "  ✗ Failed to fetch loans: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Next Steps" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Open browser and login as staff" -ForegroundColor White
Write-Host "2. Go to Loan Approval page" -ForegroundColor White
Write-Host "3. Look for loan: 'Test Gold Necklace - Photo Test'" -ForegroundColor White
Write-Host "4. Click 'Review & Approve'" -ForegroundColor White
Write-Host "5. You should see:" -ForegroundColor White
Write-Host "   📸 Gold Item Photos (2)" -ForegroundColor Gray
Write-Host "   [👁 View Photo 1] [👁 View Photo 2]" -ForegroundColor Gray
Write-Host ""
Write-Host "If you see 'View Photo' buttons, photos are working!" -ForegroundColor Green
Write-Host "If you see red warning, check backend console." -ForegroundColor Yellow
Write-Host ""
Write-Host "For customer testing:" -ForegroundColor Cyan
Write-Host "1. Login as customer in browser" -ForegroundColor White
Write-Host "2. Open console (F12)" -ForegroundColor White
Write-Host "3. Upload gold with photos" -ForegroundColor White
Write-Host "4. Watch console for:" -ForegroundColor White
Write-Host "   'Gold data with photos: {...}'" -ForegroundColor Gray
Write-Host "   'photoCount: 2'" -ForegroundColor Gray
Write-Host "5. Submit loan and watch console" -ForegroundColor White
Write-Host ""
