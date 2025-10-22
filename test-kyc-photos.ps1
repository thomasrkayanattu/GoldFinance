# Test KYC and Photo Display
Write-Host "Testing KYC Endpoint and Photo Display" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

# Step 1: Login as staff
Write-Host "1. Logging in as staff..." -ForegroundColor Yellow
$staffEmail = Read-Host "Enter staff email (or press Enter for staff@goldfinance.com)"
if ([string]::IsNullOrWhiteSpace($staffEmail)) {
    $staffEmail = "staff@goldfinance.com"
}

$staffPassword = Read-Host "Enter staff password" -AsSecureString
$staffPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($staffPassword))

$loginBody = @{
    email = $staffEmail
    password = $staffPasswordPlain
} | ConvertTo-Json

try {
    $loginResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -Body $loginBody `
        -ContentType "application/json" `
        -UseBasicParsing
    
    $loginResult = $loginResponse.Content | ConvertFrom-Json
    $token = $loginResult.token
    
    Write-Host "   ✓ Login successful!" -ForegroundColor Green
    Write-Host "   Staff: $($loginResult.user.name)" -ForegroundColor Cyan
    Write-Host ""
} catch {
    Write-Host "   ✗ Login failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    exit
}

# Step 2: Test KYC endpoint
Write-Host "2. Testing KYC endpoint..." -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
}

try {
    Write-Host "   Calling: GET http://localhost:5000/api/kyc" -ForegroundColor Gray
    $kycResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/kyc" `
        -Headers $headers `
        -UseBasicParsing
    
    $kycData = $kycResponse.Content | ConvertFrom-Json
    Write-Host "   ✓ KYC endpoint working!" -ForegroundColor Green
    Write-Host "   Total KYC requests: $($kycData.Count)" -ForegroundColor Cyan
    
    $pendingKyc = $kycData | Where-Object { $_.status -eq 'pending' }
    Write-Host "   Pending KYC: $($pendingKyc.Count)" -ForegroundColor Yellow
    
    $approvedKyc = $kycData | Where-Object { $_.status -eq 'approved' }
    Write-Host "   Approved KYC: $($approvedKyc.Count)" -ForegroundColor Green
    
    $rejectedKyc = $kycData | Where-Object { $_.status -eq 'rejected' }
    Write-Host "   Rejected KYC: $($rejectedKyc.Count)" -ForegroundColor Red
    
    if ($kycData.Count -gt 0) {
        Write-Host ""
        Write-Host "   KYC Details:" -ForegroundColor Cyan
        foreach ($kyc in $kycData) {
            Write-Host "   ---" -ForegroundColor Gray
            Write-Host "   ID: $($kyc._id)" -ForegroundColor White
            Write-Host "   Customer: $($kyc.fullName)" -ForegroundColor White
            Write-Host "   Status: $($kyc.status)" -ForegroundColor $(if ($kyc.status -eq 'pending') { 'Yellow' } elseif ($kyc.status -eq 'approved') { 'Green' } else { 'Red' })
            Write-Host "   PAN: $($kyc.panNumber)" -ForegroundColor Gray
            Write-Host "   Aadhaar: $($kyc.aadhaarNumber)" -ForegroundColor Gray
            
            # Check for documents
            if ($kyc.documents) {
                Write-Host "   Documents:" -ForegroundColor Cyan
                if ($kyc.documents.panCard) {
                    $panLength = $kyc.documents.panCard.Length
                    Write-Host "     ✓ PAN Card: $panLength characters" -ForegroundColor Green
                }
                if ($kyc.documents.aadhaarCard) {
                    $aadhaarLength = $kyc.documents.aadhaarCard.Length
                    Write-Host "     ✓ Aadhaar Card: $aadhaarLength characters" -ForegroundColor Green
                }
                if ($kyc.documents.photo) {
                    $photoLength = $kyc.documents.photo.Length
                    Write-Host "     ✓ Photo: $photoLength characters" -ForegroundColor Green
                }
                if ($kyc.documents.incomeProof) {
                    $incomeLength = $kyc.documents.incomeProof.Length
                    Write-Host "     ✓ Income Proof: $incomeLength characters" -ForegroundColor Green
                }
            } else {
                Write-Host "   Documents: None" -ForegroundColor Red
            }
            
            Write-Host "   Created: $($kyc.createdAt)" -ForegroundColor Gray
        }
    } else {
        Write-Host ""
        Write-Host "   ⚠ No KYC requests found in database!" -ForegroundColor Yellow
        Write-Host "   This is why the dashboard shows 0." -ForegroundColor Yellow
    }
    Write-Host ""
} catch {
    Write-Host "   ✗ KYC endpoint failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errorBody = $reader.ReadToEnd()
        Write-Host "   Response: $errorBody" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host "Test Complete!" -ForegroundColor Green
Write-Host ""

# Recommendations
if ($kycData.Count -eq 0) {
    Write-Host "RECOMMENDATIONS:" -ForegroundColor Yellow
    Write-Host "1. Create a test KYC request:" -ForegroundColor White
    Write-Host "   - Login as customer" -ForegroundColor Gray
    Write-Host "   - Complete KYC form with documents" -ForegroundColor Gray
    Write-Host "   - Submit KYC" -ForegroundColor Gray
    Write-Host "   - Return to staff dashboard" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Or check MongoDB directly:" -ForegroundColor White
    Write-Host "   - Open MongoDB Compass" -ForegroundColor Gray
    Write-Host "   - Connect to your database" -ForegroundColor Gray
    Write-Host "   - Check 'kycrequests' collection" -ForegroundColor Gray
} elseif ($pendingKyc.Count -eq 0) {
    Write-Host "NOTE:" -ForegroundColor Cyan
    Write-Host "All KYC requests have been processed (approved/rejected)." -ForegroundColor White
    Write-Host "No pending KYC requests at this time." -ForegroundColor White
}

# Check for documents
$kycWithoutDocs = $kycData | Where-Object { -not $_.documents -or ($_.documents.PSObject.Properties.Count -eq 0) }
if ($kycWithoutDocs.Count -gt 0) {
    Write-Host ""
    Write-Host "WARNING:" -ForegroundColor Red
    Write-Host "$($kycWithoutDocs.Count) KYC request(s) have NO documents attached!" -ForegroundColor Red
    Write-Host "This means customers submitted KYC without uploading photos." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To fix:" -ForegroundColor White
    Write-Host "- Customers need to re-submit KYC with documents" -ForegroundColor Gray
    Write-Host "- Or update the KYC form to require document uploads" -ForegroundColor Gray
}
