# Fix: Pending Loans Still Showing 0

## Issue Fixed
Changed the API endpoint from `/api/loans/list` to `/api/loans` to match the backend route configuration.

## What Was Wrong
The frontend was calling the wrong endpoint:
- ❌ **Before:** `GET /api/loans/list` (doesn't exist)
- ✅ **After:** `GET /api/loans` (correct endpoint)

## How to Verify the Fix

### Step 1: Open Browser DevTools
1. Open staff dashboard in browser
2. Press **F12** to open DevTools
3. Go to **Console** tab

### Step 2: Check Console Logs
You should see logs like this every 10 seconds:
```
Auto-refreshing dashboard data...
✅ Fetched loan data: [{...}, {...}]
✅ Total loans: 2
✅ Pending loans: [{...}]
✅ Pending count: 1
```

### Step 3: Check Network Tab
1. Go to **Network** tab in DevTools
2. Look for request to `/api/loans`
3. Check the response:
   - **Status:** Should be `200 OK`
   - **Response:** Should show array of loan objects

### Step 4: Test with PowerShell Script
Run the diagnostic script:
```powershell
.\test-staff-api.ps1
```

This will:
- Login as staff
- Test the loans endpoint
- Show all loan data
- Display pending count

## Possible Reasons for Still Showing 0

### Reason 1: No Loan Requests in Database
**Check:**
- Has any customer actually submitted a loan request?
- Is the data in MongoDB?

**Solution:**
1. Login as customer
2. Submit a loan application
3. Return to staff dashboard
4. Should see Pending Loans = 1

### Reason 2: Backend Not Running
**Check:**
```powershell
netstat -ano | findstr :5000
```

**Solution:**
```powershell
cd backend
npm run dev
```

### Reason 3: Wrong Database
**Check:**
- Verify `MONGODB_URI` in `backend/.env`
- Make sure it points to the correct database

**Solution:**
- Check MongoDB connection string
- Verify database name in URI

### Reason 4: Staff User Not Authenticated
**Check:**
- Browser console shows "Forbidden" error
- Network tab shows 403 status

**Solution:**
- Logout and login again as staff
- Verify staff role is correct

### Reason 5: CORS Issue
**Check:**
- Browser console shows CORS error
- Network tab shows failed request

**Solution:**
- Verify backend CORS is configured
- Check backend is running on port 5000

## Diagnostic Steps

### Step 1: Check MongoDB Directly
```javascript
// In MongoDB Compass or shell
db.loanrequests.find({})
db.loanrequests.countDocuments({ status: 'pending' })
```

### Step 2: Test API with cURL
```powershell
# Get staff token first
$loginResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body '{"email":"staff@goldfinance.com","password":"demo123"}' `
    -ContentType "application/json"

$token = ($loginResponse.Content | ConvertFrom-Json).token

# Test loans endpoint
$headers = @{ "Authorization" = "Bearer $token" }
Invoke-WebRequest -Uri "http://localhost:5000/api/loans" -Headers $headers
```

### Step 3: Check Backend Logs
Look at the terminal where backend is running:
- Should see incoming requests
- Should NOT see errors

### Step 4: Verify Route Configuration
Check `backend/src/routes/loan.route.ts`:
```typescript
router.get('/', requireRole('staff'), listLoans); // ✅ Correct
```

## Expected Behavior After Fix

### When Dashboard Loads:
```
Console Output:
✅ Fetched loan data: [
  {
    _id: "...",
    customerId: "...",
    amount: 50000,
    status: "pending",
    ...
  }
]
✅ Total loans: 1
✅ Pending loans: [{ ... }]
✅ Pending count: 1
```

### Dashboard Display:
- **Pending Loans stat card:** Shows `1` (or actual count)
- **Loan Requests tab:** Shows loan cards with details
- **Auto-refresh badge:** Shows last updated time

## Create Test Data

If you have no loan requests, create one:

### Option 1: Via Web Interface
1. **Register as customer** (if not already)
   - Go to: http://localhost:5173/register
   - Fill in details, select "Customer" role

2. **Login as customer**
   - Go to: http://localhost:5173/login

3. **Submit loan application**
   - Navigate to loan application page
   - Fill in:
     - Amount: 50000
     - Purpose: Business
     - Collateral Type: Gold
     - Gold Details: 50g, 22K
   - Submit

4. **Login as staff**
   - Logout from customer
   - Login as staff
   - Check dashboard

### Option 2: Via API
```powershell
# Login as customer
$customerLogin = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body '{"email":"customer@example.com","password":"password123"}' `
    -ContentType "application/json"

$customerToken = ($customerLogin.Content | ConvertFrom-Json).token

# Submit loan
$loanBody = @{
    amount = 50000
    purpose = "Business expansion"
    collateralType = "gold"
    goldDetails = @{
        weightGrams = 50
        karat = 22
        description = "Gold necklace"
    }
} | ConvertTo-Json

$headers = @{ "Authorization" = "Bearer $customerToken" }
Invoke-WebRequest -Uri "http://localhost:5000/api/loans/submit" `
    -Method POST `
    -Body $loanBody `
    -ContentType "application/json" `
    -Headers $headers
```

## Verification Checklist

After the fix, verify:

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] MongoDB connected (check backend console)
- [ ] Logged in as staff user
- [ ] Browser console shows no errors
- [ ] Console shows "✅ Fetched loan data"
- [ ] Console shows correct pending count
- [ ] Dashboard stats show correct numbers
- [ ] Loan cards appear in "Loan Requests" tab
- [ ] Auto-refresh working (timestamp updates)

## Files Modified
- `src/components/Staff/Dashboard.tsx`
  - Changed endpoint from `/api/loans/list` to `/api/loans`
  - Added detailed console logging

## Summary

✅ **Fixed API endpoint:** `/api/loans/list` → `/api/loans`  
✅ **Added detailed logging:** Shows fetched data and counts  
✅ **Created test script:** `test-staff-api.ps1` for diagnostics  

**Next Steps:**
1. Refresh the staff dashboard (or wait 10 seconds for auto-refresh)
2. Check browser console for the new detailed logs
3. If still showing 0, run `.\test-staff-api.ps1` to diagnose
4. If no data found, create a test loan request

The pending loans count should now display correctly! 🎉
