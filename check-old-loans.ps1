# Check Old Loans Structure
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Checking Old Loan Data Structure" -ForegroundColor Cyan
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
    exit
}

# Fetch all loans
$staffHeaders = @{
    "Authorization" = "Bearer $staffToken"
}

try {
    $loans = Invoke-RestMethod -Uri "$API_URL/loans" -Method GET -Headers $staffHeaders
    Write-Host "✓ Fetched $($loans.Count) loans" -ForegroundColor Green
    Write-Host ""
    
    if ($loans.Count -eq 0) {
        Write-Host "No loans in database!" -ForegroundColor Red
        exit
    }
    
    # Analyze each loan
    Write-Host "Analyzing loan structure..." -ForegroundColor Yellow
    Write-Host "==================================================" -ForegroundColor Gray
    
    foreach ($loan in $loans) {
        Write-Host ""
        Write-Host "Loan ID: $($loan._id)" -ForegroundColor Cyan
        Write-Host "Created: $(([DateTime]$loan.createdAt).ToString('yyyy-MM-dd HH:mm:ss'))" -ForegroundColor Gray
        Write-Host "Amount: ₹$($loan.amount)" -ForegroundColor Gray
        Write-Host "Status: $($loan.status)" -ForegroundColor Gray
        
        # Check what fields exist
        Write-Host ""
        Write-Host "Fields present:" -ForegroundColor Yellow
        
        if ($loan.PSObject.Properties['goldDetails']) {
            Write-Host "  ✓ goldDetails exists" -ForegroundColor Green
            
            if ($loan.goldDetails.PSObject.Properties['description']) {
                Write-Host "    ✓ description: $($loan.goldDetails.description)" -ForegroundColor Green
            } else {
                Write-Host "    ✗ description: missing" -ForegroundColor Red
            }
            
            if ($loan.goldDetails.PSObject.Properties['weightGrams']) {
                Write-Host "    ✓ weightGrams: $($loan.goldDetails.weightGrams)" -ForegroundColor Green
            } else {
                Write-Host "    ✗ weightGrams: missing" -ForegroundColor Red
            }
            
            if ($loan.goldDetails.PSObject.Properties['karat']) {
                Write-Host "    ✓ karat: $($loan.goldDetails.karat)" -ForegroundColor Green
            } else {
                Write-Host "    ✗ karat: missing" -ForegroundColor Red
            }
            
            if ($loan.goldDetails.PSObject.Properties['photos']) {
                if ($loan.goldDetails.photos -and $loan.goldDetails.photos.Count -gt 0) {
                    Write-Host "    ✓ photos: $($loan.goldDetails.photos.Count) photos" -ForegroundColor Green
                    Write-Host "      First photo length: $($loan.goldDetails.photos[0].Length) chars" -ForegroundColor Green
                    Write-Host "      Starts with: $($loan.goldDetails.photos[0].Substring(0, 30))..." -ForegroundColor Gray
                } else {
                    Write-Host "    ✗ photos: empty array []" -ForegroundColor Red
                }
            } else {
                Write-Host "    ✗ photos: field doesn't exist" -ForegroundColor Red
            }
        } else {
            Write-Host "  ✗ goldDetails doesn't exist" -ForegroundColor Red
        }
        
        # Check for other possible photo fields
        Write-Host ""
        Write-Host "Checking for other photo fields:" -ForegroundColor Yellow
        
        $allProperties = $loan.PSObject.Properties.Name
        foreach ($prop in $allProperties) {
            if ($prop -match "photo|image|picture") {
                Write-Host "  Found: $prop" -ForegroundColor Cyan
                Write-Host "    Value: $($loan.$prop)" -ForegroundColor Gray
            }
        }
        
        Write-Host "==================================================" -ForegroundColor Gray
    }
    
    Write-Host ""
    Write-Host "Summary:" -ForegroundColor Cyan
    Write-Host ""
    
    $loansWithPhotos = ($loans | Where-Object { $_.goldDetails.photos -and $_.goldDetails.photos.Count -gt 0 }).Count
    $loansWithGoldDetails = ($loans | Where-Object { $_.goldDetails }).Count
    $loansWithoutGoldDetails = $loans.Count - $loansWithGoldDetails
    
    Write-Host "Total loans: $($loans.Count)" -ForegroundColor White
    Write-Host "Loans with goldDetails: $loansWithGoldDetails" -ForegroundColor White
    Write-Host "Loans without goldDetails: $loansWithoutGoldDetails" -ForegroundColor White
    Write-Host "Loans with photos in goldDetails.photos: $loansWithPhotos" -ForegroundColor White
    Write-Host ""
    
    if ($loansWithPhotos -eq 0) {
        Write-Host "==================================================" -ForegroundColor Red
        Write-Host "  DIAGNOSIS: NO PHOTOS IN DATABASE" -ForegroundColor Red
        Write-Host "==================================================" -ForegroundColor Red
        Write-Host ""
        Write-Host "The old loans do NOT have photos saved in the database." -ForegroundColor Yellow
        Write-Host ""
        Write-Host "This means:" -ForegroundColor Yellow
        Write-Host "  1. Photos were uploaded in the UI" -ForegroundColor White
        Write-Host "  2. BUT they were never sent to the backend" -ForegroundColor White
        Write-Host "  3. OR backend didn't save them" -ForegroundColor White
        Write-Host ""
        Write-Host "The fix we implemented will work for NEW loans." -ForegroundColor Green
        Write-Host "Old loans cannot be fixed (photos are lost)." -ForegroundColor Red
        Write-Host ""
        Write-Host "Solution:" -ForegroundColor Cyan
        Write-Host "  1. Submit a NEW loan as customer with photos" -ForegroundColor White
        Write-Host "  2. OR run: .\test-loan-with-photos.ps1" -ForegroundColor White
        Write-Host "  3. The NEW loan will have photos" -ForegroundColor White
        Write-Host ""
    } else {
        Write-Host "==================================================" -ForegroundColor Green
        Write-Host "  PHOTOS FOUND IN DATABASE!" -ForegroundColor Green
        Write-Host "==================================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "Some loans have photos. View those loans in staff interface." -ForegroundColor Green
        Write-Host ""
    }
    
} catch {
    Write-Host "✗ Failed to fetch loans: $_" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
}
