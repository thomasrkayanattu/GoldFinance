# 🔧 Troubleshooting Guide

## Common Issues & Solutions

### Issue 1: Changes Not Showing

**Solution:**
1. Refresh browser (Ctrl + F5 for hard refresh)
2. Clear browser cache
3. Check browser console (F12) for errors

### Issue 2: Loan Tracker Not Showing

**Check:**
1. Go to "My Loans" page
2. You should see "Application Progress" section
3. If not visible, check browser console for errors

**Expected Display:**
```
Application Progress
✅ Application Submitted
⏳ Under Review
⬜ Awaiting Decision
```

### Issue 3: Staff Not Getting Notifications

**Check:**
1. Customer must submit a NEW loan (after code changes)
2. Staff must refresh page or wait 30 seconds
3. Check notification bell (top right)

**To Test:**
1. Login as customer
2. Apply for NEW loan
3. Login as staff (incognito)
4. Check notification bell
5. Should see "📋 New Loan Application"

### Issue 4: Appointment Details Not Showing

**Check:**
1. Loan must be APPROVED by staff
2. Staff must fill appointment form (date, time, location)
3. Go to My Loans page
4. Should see appointment in tracker

### Issue 5: Backend Not Reloading

**Solution:**
```bash
# Stop all node processes
Stop-Process -Name node -Force

# Restart backend
cd backend
npm run dev

# Restart frontend
cd ..
npm run dev
```

## Quick Verification Steps

### 1. Check Backend is Running
- Open: http://localhost:5000/api/health
- Should see: `{"status":"ok"}`

### 2. Check Frontend is Running
- Open: http://localhost:5173
- Should see login page

### 3. Check Database Connection
- Backend console should show: "MongoDB connected"

### 4. Test Complete Flow

**Step 1: Register & KYC**
```
1. Register as customer
2. Submit KYC
3. Login as staff (incognito)
4. Approve KYC
```

**Step 2: Apply for Loan**
```
1. Back to customer
2. Check notification (KYC approved)
3. Apply for loan
```

**Step 3: Check Staff Notification**
```
1. Back to staff window
2. Check notification bell
3. Should see "📋 New Loan Application"
```

**Step 4: Approve Loan**
```
1. Go to Loan Approval page
2. Click "Review & Approve"
3. Fill appointment details
4. Click "Approve Loan & Schedule"
```

**Step 5: Check Customer View**
```
1. Back to customer
2. Check notification (Loan approved)
3. Go to My Loans
4. Should see tracker with appointment
```

## Browser Console Errors

### How to Check
1. Press F12
2. Go to "Console" tab
3. Look for red errors

### Common Errors

**Error: "Failed to fetch"**
- Backend not running
- Wrong API URL
- CORS issue

**Solution:**
```bash
cd backend
npm run dev
```

**Error: "Cannot read property of undefined"**
- Data not loaded yet
- Check network tab (F12 → Network)
- Look for failed API calls

**Error: "401 Unauthorized"**
- Token expired
- Logout and login again

## Network Tab Debugging

1. Press F12
2. Go to "Network" tab
3. Perform action (e.g., apply for loan)
4. Look for API calls
5. Check status codes:
   - 200: Success
   - 201: Created
   - 400: Bad request
   - 401: Unauthorized
   - 403: Forbidden
   - 500: Server error

## API Endpoint Testing

### Test Loan Submission
```bash
# In PowerShell
$token = "your-jwt-token"
$body = @{amount=50000; purpose="Business"} | ConvertTo-Json
Invoke-WebRequest -Uri http://localhost:5000/api/loans/submit -Method POST -Body $body -ContentType 'application/json' -Headers @{Authorization="Bearer $token"}
```

### Test Get My Loans
```bash
$token = "your-jwt-token"
Invoke-WebRequest -Uri http://localhost:5000/api/loans/me -Headers @{Authorization="Bearer $token"}
```

## Specific Feature Checks

### Loan Tracker
**File:** `src/components/Customer/LoanTracker.tsx`

**Check if imported:**
```typescript
// In MyLoansPage.tsx
import LoanTracker from '../../components/Customer/LoanTracker';
```

**Check if used:**
```typescript
<LoanTracker 
  status={loan.status}
  createdAt={loan.createdAt}
  appointmentDetails={loan.appointmentDetails}
  rejectionReason={loan.rejectionReason}
/>
```

### Staff Notifications
**File:** `backend/src/controllers/loan.controller.ts`

**Check code added:**
```typescript
// After loan creation
const staffUsers = await User.find({ role: 'staff' });
for (const staff of staffUsers) {
  await createNotification(...)
}
```

## Still Not Working?

### 1. Check File Saved
- Make sure all files are saved (no dots in VS Code tabs)

### 2. Hard Refresh
- Ctrl + Shift + R (Windows)
- Cmd + Shift + R (Mac)

### 3. Clear Browser Data
- Settings → Privacy → Clear browsing data
- Select "Cached images and files"

### 4. Restart Everything
```bash
# Kill all node processes
Stop-Process -Name node -Force

# Start backend
cd backend
npm run dev

# Start frontend (new terminal)
cd ..
npm run dev
```

### 5. Check Logs
**Backend logs:**
- Look at terminal where backend is running
- Should show API requests

**Frontend logs:**
- Browser console (F12)
- Look for errors or warnings

## Contact Points

If still having issues, provide:
1. Screenshot of error
2. Browser console output
3. What page you're on
4. What action you tried
5. Expected vs actual behavior

---

## Quick Test Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] MongoDB connected
- [ ] Can login
- [ ] Can submit KYC
- [ ] Staff can approve KYC
- [ ] Can apply for loan
- [ ] Staff gets notification of new loan
- [ ] Loan tracker shows in My Loans
- [ ] Staff can approve with appointment
- [ ] Customer sees appointment in tracker

If all checked, system is working! ✅
