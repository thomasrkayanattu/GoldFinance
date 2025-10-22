# Test Staff Dashboard API Endpoints
Write-Host "Testing Staff Dashboard API" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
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
    Write-Host "   Role: $($loginResult.user.role)" -ForegroundColor Cyan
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
    $kycResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/kyc/list" `
        -Headers $headers `
        -UseBasicParsing
    
    $kycData = $kycResponse.Content | ConvertFrom-Json
    Write-Host "   ✓ KYC endpoint working!" -ForegroundColor Green
    Write-Host "   Total KYC requests: $($kycData.Count)" -ForegroundColor Cyan
    
    $pendingKyc = $kycData | Where-Object { $_.status -eq 'pending' }
    Write-Host "   Pending KYC: $($pendingKyc.Count)" -ForegroundColor Yellow
    
    if ($kycData.Count -gt 0) {
        Write-Host "   Sample KYC:" -ForegroundColor Cyan
        $kycData[0] | Format-List _id, fullName, status, createdAt
    }
    Write-Host ""
} catch {
    Write-Host "   ✗ KYC endpoint failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Step 3: Test Loans endpoint
Write-Host "3. Testing Loans endpoint..." -ForegroundColor Yellow

try {
    $loansResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/loans" `
        -Headers $headers `
        -UseBasicParsing
    
    $loansData = $loansResponse.Content | ConvertFrom-Json
    Write-Host "   ✓ Loans endpoint working!" -ForegroundColor Green
    Write-Host "   Total loan requests: $($loansData.Count)" -ForegroundColor Cyan
    
    $pendingLoans = $loansData | Where-Object { $_.status -eq 'pending' }
    Write-Host "   Pending Loans: $($pendingLoans.Count)" -ForegroundColor Yellow
    
    $approvedLoans = $loansData | Where-Object { $_.status -eq 'approved' }
    Write-Host "   Approved Loans: $($approvedLoans.Count)" -ForegroundColor Green
    
    $rejectedLoans = $loansData | Where-Object { $_.status -eq 'rejected' }
    Write-Host "   Rejected Loans: $($rejectedLoans.Count)" -ForegroundColor Red
    
    if ($loansData.Count -gt 0) {
        Write-Host ""
        Write-Host "   Loan Details:" -ForegroundColor Cyan
        foreach ($loan in $loansData) {
            Write-Host "   ---" -ForegroundColor Gray
            Write-Host "   ID: $($loan._id)" -ForegroundColor White
            Write-Host "   Amount: ₹$($loan.amount)" -ForegroundColor White
            Write-Host "   Status: $($loan.status)" -ForegroundColor $(if ($loan.status -eq 'pending') { 'Yellow' } elseif ($loan.status -eq 'approved') { 'Green' } else { 'Red' })
            Write-Host "   Customer ID: $($loan.customerId)" -ForegroundColor Gray
            if ($loan.purpose) {
                Write-Host "   Purpose: $($loan.purpose)" -ForegroundColor Gray
            }
            Write-Host "   Created: $($loan.createdAt)" -ForegroundColor Gray
        }
    } else {
        Write-Host ""
        Write-Host "   ⚠ No loan requests found in database!" -ForegroundColor Yellow
        Write-Host "   This is why the dashboard shows 0." -ForegroundColor Yellow
    }
    Write-Host ""
} catch {
    Write-Host "   ✗ Loans endpoint failed!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errorBody = $reader.ReadToEnd()
        Write-Host "   Response: $errorBody" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "Test Complete!" -ForegroundColor Green
Write-Host ""

# Step 4: Recommendations
if ($loansData.Count -eq 0) {
    Write-Host "RECOMMENDATIONS:" -ForegroundColor Yellow
    Write-Host "1. Create a test loan request:" -ForegroundColor White
    Write-Host "   - Login as customer" -ForegroundColor Gray
    Write-Host "   - Submit a loan application" -ForegroundColor Gray
    Write-Host "   - Return to staff dashboard" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Or check MongoDB directly:" -ForegroundColor White
    Write-Host "   - Open MongoDB Compass" -ForegroundColor Gray
    Write-Host "   - Connect to your database" -ForegroundColor Gray
    Write-Host "   - Check 'loanrequests' collection" -ForegroundColor Gray
}
