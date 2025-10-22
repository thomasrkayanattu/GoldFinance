# Test Photo Upload and Viewing
Write-Host "Testing Photo Upload System" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

# Step 1: Check if backend is running
Write-Host "1. Checking backend status..." -ForegroundColor Yellow
try {
    $healthCheck = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing
    Write-Host "   ✓ Backend is running!" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "   ✗ Backend is NOT running!" -ForegroundColor Red
    Write-Host "   Please start backend: cd backend && npm run dev" -ForegroundColor Yellow
    exit
}

# Step 2: Login as customer
Write-Host "2. Login as customer to test photo upload..." -ForegroundColor Yellow
$customerEmail = Read-Host "Enter customer email"
$customerPassword = Read-Host "Enter customer password" -AsSecureString
$customerPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($customerPassword))

$loginBody = @{
    email = $customerEmail
    password = $customerPasswordPlain
} | ConvertTo-Json

try {
    $loginResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -Body $loginBody `
        -ContentType "application/json" `
        -UseBasicParsing
    
    $loginResult = $loginResponse.Content | ConvertFrom-Json
    $customerToken = $loginResult.token
    
    Write-Host "   ✓ Customer login successful!" -ForegroundColor Green
    Write-Host "   Customer: $($loginResult.user.name)" -ForegroundColor Cyan
    Write-Host ""
} catch {
    Write-Host "   ✗ Customer login failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    exit
}

# Step 3: Create a test base64 image (small red square)
Write-Host "3. Creating test photo (small red square)..." -ForegroundColor Yellow
$testImageBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC"
Write-Host "   ✓ Test image created!" -ForegroundColor Green
Write-Host ""

# Step 4: Submit KYC with test photos
Write-Host "4. Submitting KYC with test photos..." -ForegroundColor Yellow
$kycBody = @{
    fullName = "Test Customer Photo"
    panNumber = "TESTX1234Y"
    aadhaarNumber = "1234 5678 9012"
    address = "Test Address, Mumbai"
    documents = @{
        panCard = $testImageBase64
        aadhaarCard = $testImageBase64
        photo = $testImageBase64
        incomeProof = $testImageBase64
    }
} | ConvertTo-Json -Depth 10

try {
    $headers = @{ "Authorization" = "Bearer $customerToken" }
    $kycResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/kyc/submit" `
        -Method POST `
        -Body $kycBody `
        -ContentType "application/json" `
        -Headers $headers `
        -UseBasicParsing
    
    $kycResult = $kycResponse.Content | ConvertFrom-Json
    Write-Host "   ✓ KYC submitted successfully!" -ForegroundColor Green
    Write-Host "   KYC ID: $($kycResult._id)" -ForegroundColor Cyan
    Write-Host ""
    
    # Check if documents were saved
    if ($kycResult.documents) {
        Write-Host "   ✓ Documents field exists!" -ForegroundColor Green
        if ($kycResult.documents.panCard) {
            Write-Host "     ✓ PAN Card: $($kycResult.documents.panCard.Substring(0, 50))..." -ForegroundColor Green
        }
        if ($kycResult.documents.aadhaarCard) {
            Write-Host "     ✓ Aadhaar Card: Saved" -ForegroundColor Green
        }
        if ($kycResult.documents.photo) {
            Write-Host "     ✓ Photo: Saved" -ForegroundColor Green
        }
        if ($kycResult.documents.incomeProof) {
            Write-Host "     ✓ Income Proof: Saved" -ForegroundColor Green
        }
    } else {
        Write-Host "   ✗ Documents field is MISSING!" -ForegroundColor Red
        Write-Host "   This means photos are not being saved to database." -ForegroundColor Yellow
    }
    Write-Host ""
} catch {
    Write-Host "   ✗ KYC submission failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errorBody = $reader.ReadToEnd()
        Write-Host "   Response: $errorBody" -ForegroundColor Red
    }
    exit
}

# Step 5: Login as staff and check
Write-Host "5. Logging in as staff to verify..." -ForegroundColor Yellow
$staffEmail = Read-Host "Enter staff email (or press Enter for staff@goldfinance.com)"
if ([string]::IsNullOrWhiteSpace($staffEmail)) {
    $staffEmail = "staff@goldfinance.com"
}

$staffPassword = Read-Host "Enter staff password" -AsSecureString
$staffPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($staffPassword))

$staffLoginBody = @{
    email = $staffEmail
    password = $staffPasswordPlain
} | ConvertTo-Json

try {
    $staffLoginResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -Body $staffLoginBody `
        -ContentType "application/json" `
        -UseBasicParsing
    
    $staffLoginResult = $staffLoginResponse.Content | ConvertFrom-Json
    $staffToken = $staffLoginResult.token
    
    Write-Host "   ✓ Staff login successful!" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "   ✗ Staff login failed!" -ForegroundColor Red
    exit
}

# Step 6: Fetch KYC as staff
Write-Host "6. Fetching KYC requests as staff..." -ForegroundColor Yellow
try {
    $staffHeaders = @{ "Authorization" = "Bearer $staffToken" }
    $staffKycResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/kyc" `
        -Headers $staffHeaders `
        -UseBasicParsing
    
    $staffKycData = $staffKycResponse.Content | ConvertFrom-Json
    Write-Host "   ✓ KYC data fetched!" -ForegroundColor Green
    Write-Host "   Total KYC: $($staffKycData.Count)" -ForegroundColor Cyan
    
    # Find our test KYC
    $testKyc = $staffKycData | Where-Object { $_.fullName -eq "Test Customer Photo" }
    if ($testKyc) {
        Write-Host "   ✓ Found test KYC!" -ForegroundColor Green
        Write-Host "   Status: $($testKyc.status)" -ForegroundColor Cyan
        
        if ($testKyc.documents) {
            Write-Host "   ✓ Documents field exists!" -ForegroundColor Green
            Write-Host ""
            Write-Host "   Documents available:" -ForegroundColor Cyan
            if ($testKyc.documents.panCard) { Write-Host "     ✓ PAN Card" -ForegroundColor Green }
            if ($testKyc.documents.aadhaarCard) { Write-Host "     ✓ Aadhaar Card" -ForegroundColor Green }
            if ($testKyc.documents.photo) { Write-Host "     ✓ Photo" -ForegroundColor Green }
            if ($testKyc.documents.incomeProof) { Write-Host "     ✓ Income Proof" -ForegroundColor Green }
            Write-Host ""
            Write-Host "   ✓ Photos should be visible in staff dashboard!" -ForegroundColor Green
        } else {
            Write-Host "   ✗ Documents field is MISSING!" -ForegroundColor Red
            Write-Host "   Photos were not saved to database." -ForegroundColor Yellow
        }
    } else {
        Write-Host "   ⚠ Test KYC not found" -ForegroundColor Yellow
    }
    Write-Host ""
} catch {
    Write-Host "   ✗ Failed to fetch KYC!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "Test Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host "1. Open staff dashboard in browser" -ForegroundColor White
Write-Host "2. Check if Pending KYC shows 1 or more" -ForegroundColor White
Write-Host "3. Look for 'View Photo' buttons" -ForegroundColor White
Write-Host "4. Click buttons to open photos" -ForegroundColor White
