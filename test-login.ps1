# Test Login API for GoldFinance
Write-Host "Testing GoldFinance Login API" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

# Test 1: Health Check
Write-Host "1. Testing Backend Health..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing
    Write-Host "   ✓ Backend is running!" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Backend is NOT running!" -ForegroundColor Red
    Write-Host "   Please start backend: cd backend && npm run dev" -ForegroundColor Yellow
    exit
}

Write-Host ""

# Test 2: Try to login with your credentials
Write-Host "2. Testing Login with your credentials..." -ForegroundColor Yellow
$email = Read-Host "Enter your email (gmail)"
$password = Read-Host "Enter your password" -AsSecureString
$passwordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))

$loginBody = @{
    email = $email
    password = $passwordPlain
} | ConvertTo-Json

Write-Host "   Attempting login for: $email" -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
        -Method POST `
        -Body $loginBody `
        -ContentType "application/json" `
        -UseBasicParsing
    
    $result = $response.Content | ConvertFrom-Json
    
    Write-Host "   ✓ Login successful!" -ForegroundColor Green
    Write-Host "   User ID: $($result.user.id)" -ForegroundColor Cyan
    Write-Host "   Email: $($result.user.email)" -ForegroundColor Cyan
    Write-Host "   Role: $($result.user.role)" -ForegroundColor Cyan
    Write-Host "   Token: $($result.token.Substring(0, 50))..." -ForegroundColor Cyan
} catch {
    Write-Host "   ✗ Login failed!" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "   Status Code: $statusCode" -ForegroundColor Red
        
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errorBody = $reader.ReadToEnd()
        Write-Host "   Response: $errorBody" -ForegroundColor Red
        
        $errorJson = $errorBody | ConvertFrom-Json
        Write-Host ""
        Write-Host "   Error Message: $($errorJson.message)" -ForegroundColor Yellow
        
        # Provide helpful diagnostics
        if ($statusCode -eq 401) {
            Write-Host ""
            Write-Host "   DIAGNOSIS:" -ForegroundColor Yellow
            Write-Host "   - The email or password is incorrect" -ForegroundColor White
            Write-Host "   - Make sure you registered this account first" -ForegroundColor White
            Write-Host "   - Passwords are case-sensitive" -ForegroundColor White
            Write-Host "   - Email is converted to lowercase automatically" -ForegroundColor White
        }
    } else {
        Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""

# Test 3: Check if user exists in database
Write-Host "3. Checking user registration status..." -ForegroundColor Yellow
Write-Host "   Would you like to try registering this account? (Y/N)" -ForegroundColor Cyan
$register = Read-Host

if ($register -eq "Y" -or $register -eq "y") {
    Write-Host ""
    Write-Host "   Let's register your account..." -ForegroundColor Yellow
    $name = Read-Host "Enter your full name"
    $phone = Read-Host "Enter your phone number (e.g., +91 9876543210)"
    
    $registerBody = @{
        name = $name
        email = $email
        phone = $phone
        password = $passwordPlain
        role = "customer"
    } | ConvertTo-Json
    
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" `
            -Method POST `
            -Body $registerBody `
            -ContentType "application/json" `
            -UseBasicParsing
        
        $result = $response.Content | ConvertFrom-Json
        
        Write-Host "   ✓ Registration successful!" -ForegroundColor Green
        Write-Host "   User ID: $($result.user.id)" -ForegroundColor Cyan
        Write-Host "   Email: $($result.user.email)" -ForegroundColor Cyan
        Write-Host "   You can now login with these credentials!" -ForegroundColor Green
    } catch {
        Write-Host "   ✗ Registration failed!" -ForegroundColor Red
        
        if ($_.Exception.Response) {
            $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
            $errorBody = $reader.ReadToEnd()
            Write-Host "   Response: $errorBody" -ForegroundColor Red
        }
    }
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "Test Complete!" -ForegroundColor Green
