# Verify Photo Fix Implementation
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  Photo Fix Verification Script" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

$allGood = $true

# 1. Check if GoldUpload has fileToBase64
Write-Host "1. Checking GoldUpload.tsx for photo conversion..." -ForegroundColor Yellow
$hasFileToBase64 = Select-String -Path "src\components\Customer\GoldUpload.tsx" -Pattern "fileToBase64" -Quiet
if ($hasFileToBase64) {
    Write-Host "   ✓ fileToBase64 function exists" -ForegroundColor Green
} else {
    Write-Host "   ✗ fileToBase64 function MISSING!" -ForegroundColor Red
    $allGood = $false
}

# 2. Check if Dashboard submits to API
Write-Host "`n2. Checking Dashboard.tsx for API submission..." -ForegroundColor Yellow
$hasLoanSubmit = Select-String -Path "src\components\Customer\Dashboard.tsx" -Pattern "loans/submit" -Quiet
if ($hasLoanSubmit) {
    Write-Host "   ✓ Loan submission to API exists" -ForegroundColor Green
} else {
    Write-Host "   ✗ Loan submission MISSING!" -ForegroundColor Red
    $allGood = $false
}

# 3. Check if GoldVerification component exists
Write-Host "`n3. Checking GoldVerification component..." -ForegroundColor Yellow
if (Test-Path "src\components\Staff\GoldVerification.tsx") {
    Write-Host "   ✓ GoldVerification component exists" -ForegroundColor Green
} else {
    Write-Host "   ✗ GoldVerification component MISSING!" -ForegroundColor Red
    $allGood = $false
}

# 4. Check if LoanApproval has photo viewer
Write-Host "`n4. Checking LoanApproval for photo viewer..." -ForegroundColor Yellow
$hasPhotoModal = Select-String -Path "src\components\Staff\LoanApproval.tsx" -Pattern "showPhotoModal" -Quiet
if ($hasPhotoModal) {
    Write-Host "   ✓ Photo viewer modal exists" -ForegroundColor Green
} else {
    Write-Host "   ✗ Photo viewer modal MISSING!" -ForegroundColor Red
    $allGood = $false
}

# 5. Check if auth controller supports x-user-id
Write-Host "`n5. Checking auth controller for customer name fetch..." -ForegroundColor Yellow
$hasUserIdHeader = Select-String -Path "backend\src\controllers\auth.controller.ts" -Pattern "x-user-id" -Quiet
if ($hasUserIdHeader) {
    Write-Host "   ✓ Customer name fetch support exists" -ForegroundColor Green
} else {
    Write-Host "   ✗ Customer name fetch MISSING!" -ForegroundColor Red
    $allGood = $false
}

Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan

if ($allGood) {
    Write-Host "  ✓ ALL CHECKS PASSED!" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Yellow
    Write-Host "1. Make sure backend is running (npm run dev in backend folder)" -ForegroundColor White
    Write-Host "2. Make sure frontend is running (npm run dev in root folder)" -ForegroundColor White
    Write-Host "3. Submit a NEW loan as customer with photos" -ForegroundColor White
    Write-Host "4. Check browser console for:" -ForegroundColor White
    Write-Host "   - 'Gold data with photos: {...}'" -ForegroundColor Gray
    Write-Host "   - 'Loan submitted successfully: {...}'" -ForegroundColor Gray
    Write-Host "5. Login as staff and go to Gold Verification page" -ForegroundColor White
    Write-Host "6. Click 'Verify Gold' and check if photos appear" -ForegroundColor White
    Write-Host ""
    Write-Host "IMPORTANT:" -ForegroundColor Red
    Write-Host "Old loans submitted BEFORE this fix will NOT have photos." -ForegroundColor Yellow
    Write-Host "You MUST submit a NEW loan to test the photo feature!" -ForegroundColor Yellow
} else {
    Write-Host "  ✗ SOME CHECKS FAILED!" -ForegroundColor Red
    Write-Host "==================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Please fix the missing components above." -ForegroundColor Yellow
    Write-Host "Check the error messages and ensure all files are saved." -ForegroundColor Yellow
}

Write-Host ""
