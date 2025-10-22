# Dashboard Refresh Fix

## Issue
Staff dashboard **Pending Loans** count shows 0 and doesn't update when customers send loan requests.

## Root Causes

### 1. No Auto-Refresh
The dashboard only fetches data once when the page loads. If a customer submits a loan request after the staff dashboard is already open, the staff won't see it without manually refreshing the browser.

### 2. Possible API Issue
The `/api/loans/list` endpoint might not be returning data correctly for staff users.

## Solutions Implemented

### 1. Added Manual Refresh Button
Added a "Refresh" button at the top of the dashboard that allows staff to manually reload the data.

**Features:**
- Blue button with refresh icon
- Shows "Refreshing..." with spinning icon when loading
- Disabled during refresh to prevent multiple clicks
- Updates all stats and request lists

### 2. Added Debug Logging
Added console.log statements to help diagnose API issues:
```typescript
console.log('Fetched loan data:', loanData);
console.log('Pending loans:', loanData.filter(l => l.status === 'pending'));
```

### 3. Fixed useEffect Dependency
Changed from running once to re-running when refresh is triggered:
```typescript
}, [refreshKey]); // Re-run when refreshKey changes
```

## How to Use

### For Staff Users:
1. **Login to staff dashboard**
2. **Check the stats** - if they show 0 but you expect data
3. **Click the "Refresh" button** (top right corner)
4. **Wait for data to reload** - button will show "Refreshing..." with spinning icon
5. **Stats will update** with latest data from database

### For Debugging:
1. **Open browser DevTools** (F12)
2. **Go to Console tab**
3. **Click Refresh button**
4. **Check console logs:**
   - Should see: `Fetched loan data: [...]`
   - Should see: `Pending loans: [...]`
5. **If empty arrays:**
   - Check if customer actually submitted loan
   - Check MongoDB database directly
   - Verify API endpoint is working

## Testing Steps

### Test 1: Fresh Dashboard Load
1. Login as staff
2. Check initial stats
3. **Expected:** Shows correct counts based on database

### Test 2: Customer Submits Loan
1. **Staff:** Keep dashboard open
2. **Customer:** Login and submit a loan request
3. **Staff:** Click "Refresh" button
4. **Expected:** Pending Loans count increases by 1

### Test 3: Multiple Refreshes
1. Click "Refresh" button
2. Wait for it to complete
3. Click "Refresh" again
4. **Expected:** Button disables during refresh, no errors

### Test 4: Check Console Logs
1. Open DevTools Console (F12)
2. Click "Refresh" button
3. **Expected logs:**
   ```
   Fetched loan data: [{_id: "...", amount: 50000, status: "pending", ...}]
   Pending loans: [{_id: "...", amount: 50000, status: "pending", ...}]
   ```

## Troubleshooting

### Issue: Refresh button does nothing
**Check:**
- Browser console for errors
- Backend is running
- JWT token is valid

### Issue: Still shows 0 after refresh
**Possible causes:**

#### A. No data in database
**Verify:**
```javascript
// In MongoDB shell or Compass
db.loanrequests.find({ status: 'pending' })
```

#### B. API endpoint not working
**Test API directly:**
```powershell
$token = "YOUR_STAFF_JWT_TOKEN"
$headers = @{ "Authorization" = "Bearer $token" }
Invoke-WebRequest -Uri "http://localhost:5000/api/loans/list" -Headers $headers
```

#### C. Wrong status field
**Check console logs:**
- If logs show data but stats are 0
- Check if status field is named differently
- Verify status value is exactly "pending" (lowercase)

### Issue: Console shows "Failed to fetch loans"
**Causes:**
- Backend not running
- Wrong API URL
- Staff user not authenticated
- CORS issue

**Solutions:**
1. Start backend: `cd backend && npm run dev`
2. Verify API_URL in code: `http://localhost:5000/api`
3. Re-login as staff to get fresh token
4. Check backend CORS configuration

## API Endpoint Details

### GET /api/loans/list
**Purpose:** Fetch all loan requests for staff review

**Authentication:** Required (Staff JWT token)

**Request:**
```http
GET /api/loans/list
Authorization: Bearer <staff_jwt_token>
```

**Response (Success):**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "customerId": "507f1f77bcf86cd799439012",
    "amount": 50000,
    "purpose": "Business",
    "collateralType": "gold",
    "goldDetails": {
      "weightGrams": 50,
      "karat": 22,
      "description": "Gold necklace"
    },
    "status": "pending",
    "createdAt": "2025-10-02T04:00:00.000Z",
    "updatedAt": "2025-10-02T04:00:00.000Z"
  }
]
```

**Response (Error):**
```json
{
  "message": "Forbidden"
}
```

## Files Modified
- `src/components/Staff/Dashboard.tsx`
  - Added refresh button
  - Added debug logging
  - Fixed useEffect dependency

## Future Enhancements

### Auto-Refresh (Recommended)
Add automatic refresh every 30 seconds:
```typescript
React.useEffect(() => {
  const interval = setInterval(() => {
    setRefreshKey(prev => prev + 1);
  }, 30000); // 30 seconds

  return () => clearInterval(interval);
}, []);
```

### Real-Time Updates (Advanced)
Implement WebSocket connection for instant updates:
- Backend sends notification when new loan submitted
- Frontend automatically updates without refresh
- Shows toast notification: "New loan request received"

### Refresh Indicator
Add timestamp of last refresh:
```typescript
<p className="text-xs text-gray-500">
  Last updated: {lastRefreshTime}
</p>
```

## Quick Commands

```powershell
# Start backend
cd backend
npm run dev

# Start frontend
npm run dev

# Test API endpoint
$token = (Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
  -Method POST `
  -Body '{"email":"staff@goldfinance.com","password":"demo123"}' `
  -ContentType "application/json").Content | ConvertFrom-Json | Select -ExpandProperty token

$headers = @{ "Authorization" = "Bearer $token" }
Invoke-WebRequest -Uri "http://localhost:5000/api/loans/list" -Headers $headers
```

## Summary

✅ **Added:** Manual refresh button with loading state  
✅ **Added:** Debug console logging for troubleshooting  
✅ **Fixed:** useEffect to support refresh functionality  
✅ **Improved:** Better error handling for API failures  

**Next Steps:**
1. Click the "Refresh" button to see latest data
2. Check browser console for debug logs
3. If still showing 0, follow troubleshooting steps above

The dashboard can now be manually refreshed to see the latest loan requests! 🔄
