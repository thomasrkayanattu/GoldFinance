# Restart Backend Server - Payment Endpoint Fix

## Problem
Getting **404 error** when calling:
```
POST http://localhost:5000/api/loans/payment
```

## Root Cause
The backend server is still running with the **old code** that doesn't have the payment endpoint. You need to restart it to load the new changes.

## Solution: Restart Backend Server

### Step 1: Stop Current Backend
1. Find the terminal/PowerShell window running the backend
2. Press `Ctrl + C` to stop the server
3. Wait for it to fully stop

### Step 2: Restart Backend

**Option A: Using PowerShell Script**
```powershell
cd backend
npm run dev
```

**Option B: Using the start script**
```powershell
.\start-backend.ps1
```

### Step 3: Verify Server Started
You should see:
```
🚀 Server running on port 5000
✅ Connected to MongoDB
```

### Step 4: Test Payment Endpoint

**Test in Browser Console (F12):**
```javascript
fetch('http://localhost:5000/api/loans/payment', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + localStorage.getItem('token')
  },
  body: JSON.stringify({
    loanId: 'test',
    amount: 1000,
    emiMonth: 1,
    paymentMethod: 'upi'
  })
})
.then(r => r.json())
.then(d => console.log('Response:', d))
.catch(e => console.error('Error:', e));
```

**Expected Response:**
- If loan not found: `{ message: 'Loan not found' }`
- If successful: `{ success: true, transactionId: '...', ... }`
- **NOT 404 error**

## Quick Restart Commands

### Windows PowerShell:
```powershell
# Navigate to backend
cd C:\Users\thomas robin\Desktop\project\backend

# Stop any running backend (if needed)
# Press Ctrl+C in the backend terminal

# Start backend
npm run dev
```

### Alternative: Kill and Restart
```powershell
# Kill any process on port 5000
netstat -ano | findstr :5000
# Note the PID and kill it
taskkill /PID <PID> /F

# Then start backend
cd backend
npm run dev
```

## Verify Changes Were Loaded

### Check 1: Look for Payment Route in Logs
When the server starts, you should see the routes being registered.

### Check 2: Test the Endpoint
```powershell
# PowerShell test
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method GET
# Should return: { status: 'ok', message: 'Server is running' }
```

### Check 3: Check Backend Files
Make sure these files have the payment code:

**File: `backend/src/routes/loan.route.ts`**
Should have:
```typescript
router.post('/payment', makePayment);
```

**File: `backend/src/controllers/loan.controller.ts`**
Should have:
```typescript
export async function makePayment(req: Request, res: Response) {
  // ... payment logic
}
```

## Common Issues

### Issue 1: Port Already in Use
**Error:** `EADDRINUSE: address already in use :::5000`

**Solution:**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process
taskkill /PID <PID> /F

# Restart backend
cd backend
npm run dev
```

### Issue 2: TypeScript Compilation Error
**Error:** `error TS2304: Cannot find name 'makePayment'`

**Solution:**
```powershell
# Clean and rebuild
cd backend
rm -r dist
npm run build
npm run dev
```

### Issue 3: MongoDB Connection Failed
**Error:** `MongooseError: Connection failed`

**Solution:**
```powershell
# Make sure MongoDB is running
# Check connection string in backend/.env
```

## Full Restart Procedure

```powershell
# 1. Stop backend (Ctrl+C in backend terminal)

# 2. Navigate to backend
cd C:\Users\thomas robin\Desktop\project\backend

# 3. Clean build (optional but recommended)
rm -r dist -ErrorAction SilentlyContinue

# 4. Rebuild
npm run build

# 5. Start server
npm run dev

# 6. Wait for "Server running on port 5000"

# 7. Test payment endpoint
# Open browser console and run the test fetch above
```

## After Restart - Test Payment Flow

1. **Login as customer** with a completed loan
2. **Go to My Loans** page
3. **Click "Make Payment"** button
4. **Select payment method** and fill details
5. **Click "Pay"** button
6. **Should see receipt** (not 404 error)

## Verify Backend is Running

### Quick Check:
```powershell
# Test health endpoint
curl http://localhost:5000/api/health
```

**Expected:** `{"status":"ok","message":"Server is running"}`

### Check Logs:
Look for these in the backend terminal:
```
🚀 Server running on port 5000
✅ Connected to MongoDB
```

## If Still Getting 404

### Debug Steps:

1. **Check if backend is actually running:**
```powershell
curl http://localhost:5000/api/health
```

2. **Check the exact URL:**
- Correct: `http://localhost:5000/api/loans/payment`
- Wrong: `http://localhost:5000/loans/payment` (missing /api)

3. **Check request method:**
- Must be: `POST`
- Not: `GET`

4. **Check backend logs:**
- Look for any error messages
- Check if route is registered

5. **Verify file changes:**
```powershell
# Check if payment function exists
cd backend
grep -r "makePayment" src/
```

## Success Indicators

✅ Backend starts without errors
✅ Health endpoint returns 200
✅ Payment endpoint returns something other than 404
✅ Can see payment route in backend logs
✅ Payment flow works in the app

## Need Help?

If still getting 404 after restart:
1. Check backend terminal for errors
2. Verify MongoDB is connected
3. Check if all files were saved
4. Try a clean rebuild (delete dist folder)
5. Check if port 5000 is actually the backend port

---

**TL;DR:** Stop the backend server (Ctrl+C) and restart it with `npm run dev` in the backend folder.
