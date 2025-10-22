# Check if photos exist in database
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Checking Photos in Database" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$API_URL = "http://localhost:5000/api"

# Login as staff
Write-Host "Logging in as staff..." -ForegroundColor Yellow
$staffLoginBody = @{
    email = "staff@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $staffLoginResponse = Invoke-RestMethod -Uri "$API_URL/auth/login" -Method POST -Body $staffLoginBody -ContentType "application/json"
    $staffToken = $staffLoginResponse.token
    Write-Host "✓ Login successful" -ForegroundColor Green
    Write-Host ""
} catch {
    Write-Host "✗ Login failed: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Make sure backend is running!" -ForegroundColor Yellow
    exit
}

# Fetch all loans
Write-Host "Fetching all loans..." -ForegroundColor Yellow
$staffHeaders = @{
    "Authorization" = "Bearer $staffToken"
}

try {
    $loans = Invoke-RestMethod -Uri "$API_URL/loans" -Method GET -Headers $staffHeaders
    Write-Host "✓ Fetched $($loans.Count) loans" -ForegroundColor Green
    Write-Host ""
    
    if ($loans.Count -eq 0) {
        Write-Host "No loans in database!" -ForegroundColor Red
        Write-Host ""
        Write-Host "Submit a loan as customer first:" -ForegroundColor Yellow
        Write-Host "  .\test-loan-with-photos.ps1" -ForegroundColor White
        exit
    }
    
    # Check each loan for photos
    $loansWithPhotos = 0
    $loansWithoutPhotos = 0
    
    Write-Host "Analyzing loans..." -ForegroundColor Yellow
    Write-Host "==================================================" -ForegroundColor Gray
    
    foreach ($loan in $loans) {
        $hasPhotos = $loan.goldDetails.photos -and $loan.goldDetails.photos.Count -gt 0
        
        if ($hasPhotos) {
            $loansWithPhotos++
            Write-Host ""
            Write-Host "✓ Loan with PHOTOS:" -ForegroundColor Green
        } else {
            $loansWithoutPhotos++
            Write-Host ""
            Write-Host "✗ Loan WITHOUT photos:" -ForegroundColor Red
        }
        
        Write-Host "  ID: $($loan._id)" -ForegroundColor Gray
        Write-Host "  Status: $($loan.status)" -ForegroundColor Gray
        Write-Host "  Amount: ₹$($loan.amount)" -ForegroundColor Gray
        Write-Host "  Created: $(([DateTime]$loan.createdAt).ToString('yyyy-MM-dd HH:mm'))" -ForegroundColor Gray
        
        if ($loan.goldDetails) {
            Write-Host "  Gold Details:" -ForegroundColor Gray
            Write-Host "    Description: $($loan.goldDetails.description)" -ForegroundColor Gray
            Write-Host "    Weight: $($loan.goldDetails.weightGrams)g" -ForegroundColor Gray
            Write-Host "    Purity: $($loan.goldDetails.karat)K" -ForegroundColor Gray
            
            if ($hasPhotos) {
                Write-Host "    Photos: $($loan.goldDetails.photos.Count)" -ForegroundColor Green
                Write-Host "    First photo length: $($loan.goldDetails.photos[0].Length) chars" -ForegroundColor Green
                Write-Host "    First photo preview: $($loan.goldDetails.photos[0].Substring(0, 50))..." -ForegroundColor Gray
            } else {
                Write-Host "    Photos: 0" -ForegroundColor Red
            }
        } else {
            Write-Host "  Gold Details: None" -ForegroundColor Red
        }
    }
    
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Gray
    Write-Host ""
    Write-Host "Summary:" -ForegroundColor Cyan
    Write-Host "  Total loans: $($loans.Count)" -ForegroundColor White
    Write-Host "  Loans WITH photos: $loansWithPhotos" -ForegroundColor Green
    Write-Host "  Loans WITHOUT photos: $loansWithoutPhotos" -ForegroundColor Red
    Write-Host ""
    
    if ($loansWithPhotos -eq 0) {
        Write-Host "==================================================" -ForegroundColor Red
        Write-Host "  NO LOANS WITH PHOTOS FOUND!" -ForegroundColor Red
        Write-Host "==================================================" -ForegroundColor Red
        Write-Host ""
        Write-Host "All loans in database don't have photos." -ForegroundColor Yellow
        Write-Host ""
        Write-Host "This means:" -ForegroundColor Yellow
        Write-Host "  1. These are OLD loans (submitted before photo fix)" -ForegroundColor White
        Write-Host "  2. OR customer didn't upload photos" -ForegroundColor White
        Write-Host "  3. OR photos weren't saved to database" -ForegroundColor White
        Write-Host ""
        Write-Host "Solution:" -ForegroundColor Cyan
        Write-Host "  Submit a NEW loan with photos:" -ForegroundColor White
        Write-Host "    .\test-loan-with-photos.ps1" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  OR as customer in browser:" -ForegroundColor White
        Write-Host "    1. Login as customer" -ForegroundColor Gray
        Write-Host "    2. Upload gold with photos" -ForegroundColor Gray
        Write-Host "    3. Submit loan application" -ForegroundColor Gray
        Write-Host "    4. Check console for 'photoCount: 2'" -ForegroundColor Gray
        Write-Host ""
    } else {
        Write-Host "==================================================" -ForegroundColor Green
        Write-Host "  PHOTOS FOUND IN DATABASE!" -ForegroundColor Green
        Write-Host "==================================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "  1. Login as staff in browser" -ForegroundColor White
        Write-Host "  2. Go to Gold Verification page" -ForegroundColor White
        Write-Host "  3. Open browser console (F12)" -ForegroundColor White
        Write-Host "  4. Click 'Verify Gold' on a loan WITH photos" -ForegroundColor White
        Write-Host "  5. Check console output:" -ForegroundColor White
        Write-Host "     🔍 Selected loan for verification: {...}" -ForegroundColor Gray
        Write-Host "     📸 Photo details: [...]" -ForegroundColor Gray
        Write-Host "  6. Photos should display as thumbnails" -ForegroundColor White
        Write-Host ""
        Write-Host "If photos still don't show:" -ForegroundColor Yellow
        Write-Host "  - Check browser console for errors" -ForegroundColor White
        Write-Host "  - Hard refresh browser (Ctrl + Shift + R)" -ForegroundColor White
        Write-Host "  - Check if images are too large" -ForegroundColor White
        Write-Host ""
    }
    
} catch {
    Write-Host "✗ Failed to fetch loans: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Error details: $($_.Exception.Message)" -ForegroundColor Red
}
