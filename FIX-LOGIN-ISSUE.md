# Fix Login Issue - Step by Step Guide

## Problem
You are unable to login using your Gmail and password that you registered.

## Root Cause Analysis

Based on the code review, here are the most likely causes:

### 1. **Backend Server Not Running** (Most Likely)
The backend server on port 5000 is not responding. Without the backend, login requests cannot be processed.

### 2. **Account Not Registered**
The account may not exist in the MongoDB database.

### 3. **Wrong Password**
Password mismatch (passwords are case-sensitive).

### 4. **MongoDB Connection Issue**
Backend may be running but not connected to MongoDB.

---

## Solution Steps

### Step 1: Start the Backend Server

**Option A - Using the helper script:**
```powershell
.\start-backend.ps1
```

**Option B - Manual start:**
```powershell
cd backend
npm run dev
```

**Expected Output:**
```
Server running on http://localhost:5000
MongoDB connected
```

**If you see errors:**
- `MONGODB_URI is not set` → Create/edit `backend/.env` file (see Step 2)
- `Failed to connect to MongoDB` → Check MongoDB connection string
- Port already in use → Kill the process or use different port

---

### Step 2: Configure Environment Variables

Create `backend/.env` file with:

```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/golddb
JWT_SECRET=your-secret-key-change-in-production
```

**Replace:**
- `username:password` with your MongoDB credentials
- `cluster.mongodb.net` with your MongoDB cluster URL
- `golddb` with your database name

---

### Step 3: Test Backend Health

```powershell
# Test if backend is responding
Invoke-WebRequest -Uri "http://localhost:5000/api/health"
```

Should return: `{"status":"ok"}`

---

### Step 4: Test Login

**Option A - Use the test script:**
```powershell
.\test-login.ps1
```

This script will:
- Check backend health
- Test login with your credentials
- Show detailed error messages
- Offer to register if needed

**Option B - Manual test with curl:**
```powershell
$body = @{
    email = "your.email@gmail.com"
    password = "yourpassword"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

---

### Step 5: Register Account (If Needed)

If you get "Invalid email or password" error, the account may not exist.

**Option A - Use the web interface:**
1. Navigate to: http://localhost:5173/register
2. Fill in the registration form
3. Click "Create Account"

**Option B - Use PowerShell:**
```powershell
$body = @{
    name = "Your Full Name"
    email = "your.email@gmail.com"
    phone = "+91 9876543210"
    password = "yourpassword"
    role = "customer"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

---

### Step 6: Login Again

After registration, try logging in:
1. Navigate to: http://localhost:5173/login
2. Enter your email and password
3. Click "Sign In"

---

## Verification Checklist

Before attempting login, verify:

- [ ] Backend server is running (`npm run dev` in backend directory)
- [ ] Backend shows "MongoDB connected" message
- [ ] Backend responds to health check: `http://localhost:5000/api/health`
- [ ] Frontend is running (`npm run dev` in project root)
- [ ] Frontend is accessible: `http://localhost:5173`
- [ ] Account is registered (check MongoDB or try registering)
- [ ] Password is correct (case-sensitive, min 6 characters)
- [ ] No CORS errors in browser console (F12)

---

## Common Error Messages

### "Invalid email or password"
**Meaning:** Either the email doesn't exist in database OR password is wrong.

**Solutions:**
1. Register the account first
2. Double-check password (case-sensitive)
3. Verify email is correct

### "Failed to fetch" or "Network Error"
**Meaning:** Cannot connect to backend server.

**Solutions:**
1. Start backend server: `cd backend && npm run dev`
2. Check if port 5000 is available
3. Verify backend URL in frontend: `http://localhost:5000`

### "MONGODB_URI is not set"
**Meaning:** Environment variable missing.

**Solutions:**
1. Create `backend/.env` file
2. Add `MONGODB_URI=your-connection-string`
3. Restart backend server

### "User with this email already exists"
**Meaning:** Account is already registered.

**Solutions:**
1. Use login instead of register
2. If you forgot password, register with different email (password reset not implemented)

---

## Debug Mode

### Check Backend Logs
Look at the terminal where backend is running for error messages.

### Check Frontend Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for errors when clicking login

### Check Network Requests
1. Open browser DevTools (F12)
2. Go to Network tab
3. Click login button
4. Look for the POST request to `/api/auth/login`
5. Check status code and response

**Status Codes:**
- `200` - Success
- `400` - Bad request (missing fields)
- `401` - Unauthorized (wrong credentials)
- `500` - Server error (check backend logs)

---

## Quick Commands Reference

```powershell
# Start backend
cd backend
npm run dev

# Start frontend (in new terminal)
npm run dev

# Test backend health
Invoke-WebRequest http://localhost:5000/api/health

# Test login
.\test-login.ps1

# Check running node processes
Get-Process | Where-Object {$_.ProcessName -like "*node*"}

# Kill all node processes (if needed)
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force
```

---

## Still Not Working?

If you've tried all the above and still can't login:

1. **Check MongoDB Connection:**
   - Verify MongoDB Atlas IP whitelist includes your IP
   - Test connection string in MongoDB Compass
   - Check database name is correct

2. **Check User in Database:**
   - Open MongoDB Compass or Atlas
   - Connect to your database
   - Check `users` collection
   - Look for your email (should be lowercase)
   - Verify password field is hashed (starts with `$2a$` or `$2b$`)

3. **Re-install Dependencies:**
   ```powershell
   cd backend
   Remove-Item node_modules -Recurse -Force
   npm install
   npm run dev
   ```

4. **Check bcrypt Installation:**
   ```powershell
   cd backend
   npm list bcryptjs
   ```
   Should show: `bcryptjs@2.4.3`

5. **Enable Detailed Logging:**
   Add this to `backend/src/controllers/auth.controller.ts` in the login function:
   ```typescript
   console.log('Login attempt for:', email);
   console.log('User found:', !!user);
   console.log('Password valid:', isPasswordValid);
   ```

---

## Files Created for Debugging

1. **test-login.ps1** - Interactive login testing script
2. **start-backend.ps1** - Helper script to start backend
3. **LOGIN-TROUBLESHOOTING.md** - Detailed troubleshooting guide
4. **FIX-LOGIN-ISSUE.md** - This file

---

## Next Steps After Login Works

Once you can login successfully:

1. Test other features (KYC, loans, etc.)
2. Set up proper environment variables for production
3. Consider implementing password reset functionality
4. Add email verification (optional)
5. Set up proper error handling and user feedback

---

## Need More Help?

Run the diagnostic script:
```powershell
.\test-login.ps1
```

This will guide you through the troubleshooting process interactively.
